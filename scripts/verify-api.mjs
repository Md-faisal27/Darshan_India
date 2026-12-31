/**
 * Repeatable integration check against a running Darshan server on :3000 / :4000.
 * Run with: `npm run test:api` (while `npm run dev` is running).
 * Cleans up temporary test users & interactions before exiting.
 */
import assert from "node:assert/strict";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
const API_DIRECT = process.env.TEST_API_URL || "http://127.0.0.1:4000";

function getCookie(res) {
  const setCookie = res.headers.getSetCookie?.() ?? [];
  const raw = setCookie.join("; ");
  const m = raw.match(/wv_session=([^;]+)/);
  return m ? `wv_session=${m[1]}` : "";
}

async function waitReady() {
  const deadline = Date.now() + 25_000;
  while (Date.now() < deadline) {
    try {
      const r1 = await fetch(`${BASE}/api/v1/health`);
      const r2 = await fetch(`${BASE}/login`);
      if (r1.ok && r2.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Timed out waiting for server at ${BASE}`);
}

async function main() {
  await waitReady();

  // 1. Health + DB status + security headers + X-Request-Id
  const health = await fetch(`${BASE}/api/v1/health`, {
    headers: { "X-Request-Id": "verify-req-12345" },
  });
  assert.equal(health.status, 200);
  assert.equal(health.headers.get("x-request-id"), "verify-req-12345");
  assert.equal(health.headers.get("x-content-type-options"), "nosniff");
  assert.equal(health.headers.get("x-frame-options"), "DENY");
  const healthData = await health.json();
  assert.ok(healthData.database?.backend === "mongodb" || healthData.database?.backend === "json");
  console.log(`PASS 1: Health (db=${healthData.database.backend}:${healthData.database.status}) & headers`);

  const directHealth = await fetch(`${API_DIRECT}/api/v1/health`);
  assert.equal(directHealth.status, 200);
  assert.ok(directHealth.headers.get("x-request-id"));
  console.log("PASS 2: Direct Express API health + generated X-Request-Id");

  // 2. Unauthenticated 401 checks (including admin endpoints)
  for (const [method, path, body] of [
    ["PATCH", "/api/v1/me/preferences", { ui_language: "hi" }],
    ["GET", "/api/v1/orders"],
    ["GET", "/api/v1/passes/active"],
    ["GET", "/api/v1/landmarks/lm_vns_01/audio"],
    ["GET", "/api/v1/admin/analytics"],
    ["GET", "/api/v1/admin/orders"],
  ]) {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    assert.equal(res.status, 401, `${method} ${path} expected 401, got ${res.status}`);
  }
  for (const provider of ["demo_admin", "demo_editor"]) {
    const res = await fetch(`${BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider }),
    });
    assert.equal(res.status, 403, `Passwordless ${provider} login should return 403, got ${res.status}`);
  }
  console.log("PASS 3: Unauthenticated routes return 401 & passwordless demo logins blocked (403)");

  // 3. Invalid JSON syntax -> 400
  const badJson = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{not-valid-json",
  });
  assert.equal(badJson.status, 400);
  console.log("PASS 4: Invalid JSON returns 400");

  // 4. Register / duplicate / wrong password / login / logout revocation
  const stamp = Date.now();
  const emailA = `qa_a_${stamp}@darshan.test`;
  const emailB = `qa_b_${stamp}@darshan.test`;

  const regA = await fetch(`${BASE}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ display_name: "QA User A", email: emailA, password: "StrongPassword123" }),
  });
  assert.equal(regA.status, 201);
  const regABody = await regA.json();
  assert.equal(regABody.user.password_hash, undefined);
  const oldCookieA = getCookie(regA);
  assert.ok(oldCookieA);

  // Logout bumps token_version -> old cookie must be revoked immediately!
  const logoutA = await fetch(`${BASE}/api/v1/auth/logout`, {
    method: "POST",
    headers: { Cookie: oldCookieA },
  });
  assert.equal(logoutA.status, 200);

  const reuseRevoked = await fetch(`${BASE}/api/v1/orders`, {
    headers: { Cookie: oldCookieA },
  });
  assert.equal(reuseRevoked.status, 401, "Revoked cookie should return 401 after logout");
  console.log("PASS 5: Register (201) + logout revokes old session cookie (401)");

  const dupA = await fetch(`${BASE}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ display_name: "QA User A", email: emailA, password: "StrongPassword123" }),
  });
  assert.equal(dupA.status, 409);

  const badPw = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider: "password", email: emailA, password: "WrongPassword" }),
  });
  assert.equal(badPw.status, 401);

  const loginA = await fetch(`${BASE}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider: "password", email: emailA, password: "StrongPassword123" }),
  });
  assert.equal(loginA.status, 200);
  const cookieA = getCookie(loginA);
  console.log("PASS 6: Duplicate (409), wrong password (401), login (200)");

  // 5. Magic-byte spoofed image upload rejected on /scan -> 400
  const spoofForm = new FormData();
  spoofForm.append("target_lang", "en");
  spoofForm.append(
    "image",
    new Blob([Buffer.from("not-a-real-png-script-payload")], { type: "image/png" }),
    "fake.png"
  );
  const spoofRes = await fetch(`${BASE}/api/v1/scan`, {
    method: "POST",
    headers: { Cookie: cookieA },
    body: spoofForm,
  });
  assert.equal(spoofRes.status, 400, `Expected 400 for spoofed image bytes, got ${spoofRes.status}`);
  console.log("PASS 7: Spoofed image magic-byte upload rejected (400)");

  // 6. Translate + cross-user feedback ownership check + RBAC
  const trA = await fetch(`${BASE}/api/v1/translate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieA },
    body: JSON.stringify({ text: "Hello", source_lang: "en", target_lang: "hi" }),
  });
  assert.equal(trA.status, 200);
  const trAData = await trA.json();

  const regB = await fetch(`${BASE}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ display_name: "QA User B", email: emailB, password: "StrongPassword123" }),
  });
  assert.equal(regB.status, 201);
  const cookieB = getCookie(regB);

  const hijack = await fetch(`${BASE}/api/v1/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookieB },
    body: JSON.stringify({ interaction_id: trAData.interaction_id, rating: "down" }),
  });
  assert.equal(hijack.status, 403);

  const adminForbid = await fetch(`${BASE}/api/v1/admin/analytics`, {
    headers: { Cookie: cookieB },
  });
  assert.equal(adminForbid.status, 403);
  console.log("PASS 8: Cross-user feedback (403) & admin RBAC (403)");

  // 7. Cleanup test users A & B
  const delB = await fetch(`${BASE}/api/v1/me/data?scope=account`, {
    method: "DELETE",
    headers: { Cookie: cookieB },
  });
  assert.equal(delB.status, 200);

  const delA = await fetch(`${BASE}/api/v1/me/data?scope=account`, {
    method: "DELETE",
    headers: { Cookie: cookieA },
  });
  assert.equal(delA.status, 200);

  const anonSess = await fetch(`${BASE}/api/v1/auth/session`).then((r) => r.json());
  assert.equal(anonSess.user, null);
  console.log("PASS 9: Cascading account delete + clean anonymous session");

  // 8. Styled 404 page
  const nf = await fetch(`${BASE}/nonexistent-page-check`);
  assert.equal(nf.status, 404);
  const nfHtml = await nf.text();
  assert.ok(nfHtml.includes("Page not found") && nfHtml.includes("Darshan"));
  console.log("PASS 10: Styled Next.js 404 page verified");

  // 9. Nearby geo endpoint works
  const nearby = await fetch(`${BASE}/api/v1/landmarks/nearby?lat=25.3068&lng=83.0103`);
  assert.equal(nearby.status, 200);
  const nearbyData = await nearby.json();
  assert.ok(nearbyData.count > 0);
  console.log(`PASS 11: Nearby geo lookup returned ${nearbyData.count} landmarks`);

  console.log("ALL 11 INTEGRATION CHECKS PASSED!");
}

main().catch((err) => {
  console.error("FAIL:", err);
  process.exit(1);
});
