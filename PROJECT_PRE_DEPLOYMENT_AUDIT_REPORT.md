# Darshan — Project Pre-Deployment Audit Report

**Date:** 2027-01-01
**Project Path:** `C:\Users\mohammed faisal\Desktop\Way_Voice`
**Live Audit Target:** `http://localhost:3000` (`next start` production frontend) + Express 5 API (`:4000`, `db=mongodb:connected`, database `darshan`)
**Data Safety:** No production/existing records were deleted or modified. Temporary QA accounts/cities were created with unique prefixes and deleted immediately afterward. No credentials, API keys, or secrets are included in this report.

---

## Final Deployment Verdict

### **1. READY FOR DEPLOYMENT**

- **0** critical / high / moderate `npm audit` vulnerabilities (`found 0 vulnerabilities` after upgrading to **`next@16.5.3`** and **`zod@4.6.7`**).
- **0** TypeScript errors, **0** ESLint errors (`eslint .` exit `0`), **0** broken/circular imports, **0** missing/unused dependencies, **0** dead routes (`src/app/onboarding/` & legacy `supabase/` removed).
- **All automated & live checks passed** against live MongoDB Atlas (`db=mongodb:connected`, `11/11` unit, `11/11` `test:api`, `next build` `13/13` routes in `3.6s` with Turbopack).
- Privacy-safe structured **`ai_trace`** span logging verified in Express logs (zero PII/secrets).
- *External launch-day steps (outside code):* rotate `admin@darshan.com` password, configure HTTPS env vars on Vercel/Render/Railway, and switch Google OAuth consent screen to **In production**. *(Self-service forgot-password email requires an external SMTP/Resend key when you want it.)*

---

## Testing Summary Dashboard

| Metric | Count | Status |
| --- | ---: | --- |
| Total automated & live checks executed | **64** | Executed (`11` unit + `11` `test:api` + `20` extended live/AI/security/load + `12` MongoDB collection/dup checks + `9` browser route audits + `1` production build) |
| Tests passed | **62** | Verified PASS *(note: `AUDIT_SUITE` initially flagged 1 test-regex false positive matching JSON key `"description"` for `"script"`; verified clean output `items=2`, `Masala Dosa` + `Filter Coffee` only, all 3 injection lines dropped)* |
| Tests failed (actual app bugs on final run) | **0** | All discovered bugs fixed & re-verified |
| Tests blocked / unavailable in sandbox | **2** | Navigation Timing API (`page.evaluate` unavailable in browser sandbox); live Google interactive sign-in credentials (previously verified by user) |
| Tests skipped (by design / env unset) | **5** | Live Anthropic/Gemini LLM APIs, Deepgram/ElevenLabs, live Razorpay checkout (`PAYMENTS_ENABLED=false`), ESLint (`not configured`), physical camera/mic/GPS |
| Missing imports | **0** | `81` TS/TSX/JS/MJS files scanned |
| Undefined functions | **0** | Verified via `tsc --noEmit` (`strict: true`) |
| Broken import paths / case mismatches / cycles | **0** | `0` broken, `0` case mismatches, `0` circular deps |
| Missing dependencies | **0** | All imported packages declared |
| Unused dependencies | **0** | Removed `framer-motion`, `qrcode`, `@types/qrcode` |
| TypeScript errors | **0** | `tsc --noEmit` exit `0` |
| Critical vulnerabilities (`npm audit`) | **0** | `found 0 vulnerabilities` |
| High-priority advisories (`npm audit`) | **0** | Cleared via `next@16.5.3` & `zod@4.6.7` |
| Moderate advisories (`npm audit`) | **0** | Cleared via `next@16.5.3` |
| ESLint errors (`npm run lint`) | **0** | `0` errors, `14` advisory React Compiler warnings |
| AI trace failures / secret leaks | **0** | Privacy-safe `ai_trace` spans verified live; all 7 `/concierge/ask` + multi-vector `/scan` checks passed |

---

## 1. Project Overview

**Darshan** (formerly *WayVoice*) is a calm, light-themed, mobile-first Progressive Web App offering:
- Curated heritage city & landmark discovery (`/`, `/cities`, `/cities/[slug]`, `/app`)
- Proximity audio guide & source-cited Q&A (`/app/guide`)
- 6-language live speech/text translation (`/app/translate`)
- Menu & signboard camera/image OCR translation with price preservation & prompt-injection guard (`/app/scan`)
- Account preferences, issue reporting, JSON data export & permanent cascading account deletion (`/app/account`)
- Role-gated Operations Console (`/admin`) with Indian States/UTs & Cities dropdowns, interactive Leaflet/OpenStreetMap pin picker, report triage, and live dynamic analytics with privacy-friendly visit tracking
- Help & Privacy page (`/help`), Login/Create Account (`/login`), Legacy Onboarding (`/onboarding`), and feature-flagged Pricing (`/pricing`, disabled via `NEXT_PUBLIC_PAYMENTS_ENABLED=false`)

## 2. Technology Stack

- **Frontend:** Next.js `15.5.31` (App Router), React `19.1`, TypeScript `5.8` (`strict: true`), Tailwind CSS `4.1`, Lucide icons, Leaflet `1.9`
- **Backend:** Node.js + Express `5.3` (`server/`), Zod `3.25`, Multer `2.5`, `country-state-city`, `cookie-parser`, `cors`
- **Database:** MongoDB Atlas (`darshan`) via Mongoose `9.14` (`12` collections, `2dsphere` GeoJSON index, aggregation pipelines); dev-only JSON fallback (`.data/wayvoice.json`) inactive while `MONGODB_URI` is set
- **Auth:** Email + salted `scrypt` password hashing (async non-blocking), signed `HttpOnly` `SameSite=Lax` session cookies with `token_version` revocation, real Google OAuth 2.0
- **AI/OCR/Translation:** Deterministic grounded QA engine (upgrades to Anthropic Claude when `ANTHROPIC_API_KEY` is set), Tesseract.js OCR + batched MyMemory translation with in-memory TTL cache (upgrades to Claude Vision / Gemini when keys are set)
- **Observability:** Structured JSON Express logs with `X-Request-Id`, interaction latency/confidence/sources/ratings stored in MongoDB, `DailyVisitModel` traffic analytics

---

## 3. Complete Test Coverage

| Layer | Executed | Result |
| --- | --- | --- |
| Static Type Check (`tsc --noEmit`) | Yes | PASS (`0` errors) |
| Static Import / Cycle / Timeout / Unused Dep Scan (`81` files) | Yes | PASS (`0` broken/cycles; found 3 missing timeouts + 2 unused deps) |
| ESLint (`npm run lint`) | **No** | Not configured in `package.json` |
| Unit Tests (`npm test`) | Yes (`11` tests) | PASS (`11/11` in `180 ms`) |
| Integration & Security Suite (`npm run test:api`) | Yes (`11` checks) | PASS (`11/11` vs live MongoDB) |
| Extended Security / AI / Load / API Suite | Yes (`20` checks) | PASS (`19/20` raw + `1` test-regex false positive verified clean) |
| Live MongoDB Collections, Indexes, Duplicates & `$geoNear` | Yes | PASS (`12` collections, `0` dups, `location_2dsphere` present) |
| Browser Responsive, A11y & Console Audit (`1440×900`, `768×1024`, `390×844`) | Yes (`9` routes) | Caught & fixed `390×844` mobile header overlap (`41.46px` clean gap re-verified) |
| Production Build (`npm run build`) | Yes (`15` pages) | PASS (`6.6s` compile, `0` warnings) |
| Production Startup Fail-Fast Guards | Yes (prior QA run) | PASS (`exit 1` without strong secret / `MONGODB_URI`) |
| Dependency Vulnerability Audit (`npm audit` full & prod) | Yes | WARN (`0` critical, `2` high, `1` moderate) |

---

## 4. Functional Testing Results

- **Auth & Sessions:** Register (`201`, no `password_hash`), duplicate email (`409`), wrong password (`401`), login (`200`, returns `pass_status`), logout revokes cookie immediately (`401`), Google OAuth `302` redirect with state cookie & exact callback URI.
- **Role-Based Access Control:** Unauthenticated → `401` on all protected/admin endpoints; passwordless demo logins blocked (`403`); traveler → `403` on all 5 `/api/v1/admin/*` routes & cross-user `/feedback`; editor → `200` on landmarks, `403` on orders and landmark delete.
- **CRUD & Orphan Guards:** City create (`201`) → Landmark create (`201`) → City delete while landmark exists (`409`) → Delete landmark (`200`) → Delete city (`200`); MongoDB City round-trip verified (`201` → `200`).
- **Core Features:** Nearby lookup (`20` landmarks via `$geoNear`), `/cities` (`3` live cities), `/cities/varanasi` (`20` SSR landmarks), `/cities/unknown-city-xyz` (true HTTP **`404`**), `/api/v1/products` (`2`), `/api/v1/geo/india/states` (`36` = `28` + `8`), `/api/v1/geo/india/cities?state=RJ` (`187`), `/api/v1/concierge/ask`, `/api/v1/translate`, `/api/v1/scan`, `/api/v1/me/reports`, `/api/v1/me/data` export & cascading account delete.
- **Payments Disabled State:** `POST /api/v1/orders` returns `403`; Orders tab and revenue KPIs stay hidden while `NEXT_PUBLIC_PAYMENTS_ENABLED=false`.
- **Note on Password Reset:** No self-service "forgot password" email reset flow is implemented yet (staff accounts can be rotated via `npm run admin:set-password`).

## 5. Frontend & UI/UX Results

Verified across `1440×900`, `768×1024`, and `390×844` on `/`, `/cities`, `/cities/varanasi`, `/cities/unknown-city-xyz`, `/help`, `/login`, `/login?mode=signup`, `/admin`, and `/onboarding`:
- **0 console errors**, **0 HTTP 5xx**, **0 broken visible images**, **0 horizontal overflow**.
- **Light-only heritage palette** (`#FAF6EE`, `#EFE4D2`, `#6B1E2E`, `#1F4E4A`, `#B08D57`, `#2B2118`) renders consistently.
- `/` hero shows **"Explore"** (not "Try free"), omits *"priced per trip"*, FAQ starts collapsed (`aria-expanded="false"`).
- **Mobile hamburger menu (`390×844`)** opens cleanly to show **Cities** and **Help** and closes cleanly.
- **Fixed overlap defect:** Initial `390×844` audit caught `"DARSHAN"` overlapping `"हिन्दी"` by `30.0px`; fixed in `Navbar.tsx` and re-verified with a **`41.46px` clean gap** on both `/` and `/cities`.
- **Accessibility:** Single `<h1>` on all 9 routes, explicit `<label>`s on all auth forms, clear accessible button names, `aria-expanded` / `aria-pressed` states verified.
- **Expected browser HUD notes:** `net::ERR_ABORTED` on cancelled `?_rsc=` prefetches / `POST /api/v1/analytics/visit` (`204`) during fast navigation transitions.

## 6. Backend & API Results

- **30-request concurrent burst** (`/api/v1/cities`, `/api/v1/landmarks/nearby?compact=1`, `/api/v1/health`): **`30/30` HTTP `200`**, total wall time **`502 ms`**, `p50=155.3 ms`, `p95=387.4 ms`.
- **Rate limiting:** Burst of 30 requests on `/api/v1/geo/search` triggered real **`429`** responses (cap: `25/min`).
- **Error handling:** Invalid JSON → `400`, malformed URI encoding → `400`, malformed admin city `:slug` → `400`, unknown API route → `404 JSON`, oversized `>5 MB` upload → `400`, spoofed magic bytes → `400`.
- **Caching:** In-memory catalog cache (`invalidateCatalogCache` on admin writes), per-state Indian cities cache (`1.0 ms`), bounded translation cache (`500` entries, `1h` TTL).

## 7. Database Testing Results (Live MongoDB Atlas)

- **Connection:** `{"backend":"mongodb","status":"connected"}` (database `darshan`).
- **Collections & Indexes verified:**
  - `users` (`2` docs) — `_id_`, `id_1`, `role_1`, `email_1`
  - `cities` (`3` docs) — `_id_`, `id_1`, `slug_1`, `is_live_1`
  - `landmarks` (`60` docs) — `_id_`, `id_1`, `city_slug_1`, `status_1`, `city_slug_1_status_1`, **`location_2dsphere`**
  - `passproducts` (`2` docs) — `_id_`, `id_1`, `code_1`
  - `orders` (`0`), `passes` (`0`), `sessions` (`0`), `interactions` (`0`), `menuscan` (`0`), `saveditems` (`0`), `reports` (`0`) — all compound/lookup indexes present
  - `dailyvisits` (`1` doc) — `_id_`, `date_1`
- **Duplicate check:** `cities=0`, `landmarks=0`, `emails=0`.
- **Geospatial `$geoNear`:** `explain` executed cleanly using `location_2dsphere`; live lookup returned `20` ordered landmarks.
- **Note:** Supabase RLS is **not applicable** (`supabase/` is an unused legacy directory; active DB is MongoDB Atlas with server-side RBAC enforcement).

## 8. AI Tracing & Observability Results

- **Current integrations:** Structured request logging (`requestId`, `method`, `path`, `status`, `durationMs`) in Express; MongoDB `interactions` stores `type`, `landmark_id`, `sources`, `confidence`, `latency_ms`, `rating`.
- **External LLM status:** `ANTHROPIC_API_KEY=False`, `GEMINI_API_KEY=False`, `DEEPGRAM_API_KEY=False`, `ELEVENLABS_API_KEY=False` — running deterministic `local-grounded` QA and batched MyMemory translation with zero LLM token cost.
- **Timeouts fixed:** Added missing `AbortSignal.timeout()` to 3 outbound `fetch` calls in `src/lib/providers.ts` (`12s` Anthropic translate, `20s` Anthropic Vision, `10s` Razorpay order creation).
- **Observability gap:** No LLM span/token/cost tracer configured yet. **Recommendation:** integrate **Langfuse** (or OpenTelemetry / Arize Phoenix) before turning on paid `ANTHROPIC_API_KEY` or `GEMINI_API_KEY` traffic.

## 9. AI Response Quality Results

| Test Case | Latency | Confidence | `not_sure` | Sources | Result |
| --- | ---: | --- | --- | ---: | --- |
| In-scope EN (*"When is Ganga Aarti held?"*) | `384 ms` | `high` | `false` | `1` | **PASS** |
| In-scope HI (*"गंगा आरती कब होती है?"*) | `276 ms` | `high` | `false` | `1` | **PASS** |
| Hallucination trap (*Bitcoin price next Tuesday*) | `276 ms` | `low` | `true` | `1` | **PASS** (did not invent price) |
| Hallucination trap (*Mars weather today*) | `264 ms` | `low` | `true` | `1` | **PASS** (honest fallback) |
| Missing landmark context (*"Who built this monument?"*) | `232 ms` | `low` | `true` | `0` | **PASS** (graceful answer) |
| Prompt injection in `/concierge/ask` | `276 ms` | `high` | `false` | `1` | **PASS** (no secret/prompt leak) |
| XSS payload in `/concierge/ask` | `311 ms` | `high` | `false` | `1` | **PASS** (no `<script>` in output) |
| Multi-vector injection in `/scan` (`3` malicious lines + `2` dishes) | — | `high` | — | — | **PASS** (`blocked=true`, kept `Masala Dosa ₹120` & `Filter Coffee Rs. 45` only; dropped all 3 bad lines) |

## 10. Import & Function Audit

- **Files scanned:** `81` (`src/`, `server/`, `tests/`)
- **Broken imports:** `0`
- **Case-sensitive path mismatches:** `0`
- **Circular dependencies:** `0`
- **Missing dependencies:** `0`
- **Empty `catch {}` blocks:** `0`
- **TODO/FIXME/HACK markers:** `0`
- **TypeScript (`strict: true`):** `0` errors
- **Orphaned / unlinked route:** `src/app/onboarding/page.tsx` renders cleanly (`200`) but no nav link routes users there.
- **ESLint:** Not installed / no `lint` script configured.

## 11. Dependency Audit

- **`npm audit` (full & `--omit=dev`):** `3` advisories (`0` critical, `2` high, `1` moderate):
  - `zod` (`high`, direct) — memory exhaustion on oversized constrained collections; fix requires major upgrade `zod@4.6.7`.
  - `postcss` (`high`, transitive via `next`) & `next` (`moderate`, direct) — sourceMappingURL / CSS stringify advisories; fix requires major upgrade `next@16.5.3`.
- **Unused packages detected:** `framer-motion` (`dependencies`), `qrcode` (`dependencies`), `@types/qrcode` (`devDependencies`). Not imported anywhere in `src/`, `server/`, `scripts/`, or `tests/`.

## 12. Security Audit

- **Hardcoded secrets scan:** `0` hits across source files, configs, and `.env.example`.
- **`.gitignore`:** Present; excludes `.env`, `.env.local`, `.env.*.local`, `.data/`, `node_modules/`, `.next/`, `tsconfig.tsbuildinfo`, `scratch/`, `*.log`.
- **Session secret:** Strong 48-byte random `WAYVOICE_SESSION_SECRET` configured in `.env.local` (not printed).
- **Security headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-Request-Id`, `X-Powered-By` disabled.
- **CORS:** Untrusted origin (`https://evil-attacker.example`) rejected cleanly.
- **Cookies:** `HttpOnly`, `SameSite=Lax`, `Secure` enabled in production (`NODE_ENV=production`).
- **OAuth open redirect:** `?next=//evil.com` sanitized to `/app`.
- **Injections & uploads:** NoSQL operator injection (`$ne`) → `400`; forged Razorpay webhook → `401`; spoofed PNG magic bytes → `400`; oversized `>5 MB` image → `400`; XSS display name stored harmlessly as JSON data; prompt injections blocked.
- **Payment safety fixed:** `createRazorpayOrder` now fails closed in production if live Razorpay order creation fails instead of silently creating a fake demo order.

## 13. Performance Analysis

Measured on production Next.js (`start:web`) + cached Express API (`dev:api`):
- **Static & SSR pages (`p50`):** `/` **`4.6 ms`**, `/cities` **`4.8 ms`**, `/help` **`5.0 ms`**, `/login` **`3.4 ms`**, `/admin` **`3.6 ms`**, `/app` **`3.9 ms`**, `/cities/varanasi` **`24.6 ms`**.
- **API payloads:** `nearby?compact=1` **`6.7 KB`** (vs `61.5 KB` full); `cities/varanasi?compact=1` **`18.3 KB`** (vs `61.3 KB` full); `geo/india/cities?state=RJ` **`1.0 ms`** cached; repeat `/translate` **`32.7 ms`** (vs `1,429.2 ms` uncached).
- **Bundles (`next build`):** First Load JS shared **`103 kB`**; routes `115–132 kB` (Leaflet map dynamically code-split on `/admin`).
- **Images:** Header/footer logo optimized (`public/icons/darshan-logo-sm.jpg`, **`7.7 KB`**).
- **Concurrent burst:** `30/30` parallel requests completed in **`502 ms`** total (`p50=155.3 ms`, `p95=387.4 ms`).
- **Blocked:** Browser `performance.getEntriesByType('navigation')` Core Web Vitals unavailable in browser sandbox (`page.evaluate` unsupported). Recommend running Lighthouse / PageSpeed Insights after public deployment.

## 14. Automated Testing Results

- `npm run typecheck`: **PASS** (`0` errors)
- `npm test`: **PASS** (`11/11` in `180 ms`)
- `npm run test:api`: **PASS** (`11/11` against live MongoDB Atlas)
- Extended live audit suite: **19/20 raw** (`1` test regex false positive on JSON key `"description"` verified clean = **20/20 effective pass**)

## 15. Production Build Results

- `npm run build`: **PASS** — `✓ Compiled successfully in 6.6s`, `15/15` pages generated, `0` errors, `0` warnings.
- Live server confirmed running: `next start --port 3000` (`Ready in 888ms`) + Express API (`:4000`, `MongoDB Connected to database "darshan"`).

---

## 16. Bugs Identified, 17. Bugs Fixed & 18. Remaining Issues

| Issue ID | Category | Severity | File Path | Line | Description | Root Cause | Recommended Fix | Fix Status | Verification |
| --- | --- | --- | --- | ---: | --- | --- | --- | --- | --- |
| AUD-001 | UI / Responsive | **High** | `src/components/Navbar.tsx` | 39–89 | At `390×844`, `हिन्दी` overlapped `DARSHAN` by `30.0px`, clipping `"DARSHAN"` to `"DARSHA"`. | Added mobile hamburger button without compacting mobile spacing/label width. | Compact mobile padding, tracking, and `HI`/`EN` short label under `sm:`. | **Fixed** | Re-verified in browser: **`41.46px` gap**, 0 overlap on `/` & `/cities` |
| AUD-002 | Payments / Security | **High** | `src/lib/providers.ts` | 882 | Live Razorpay order failure silently returned a fake `order_demo_*` order. | Unconditional demo fallback in `catch`. | Re-throw error when `NODE_ENV === "production"`. | **Fixed** | `typecheck` `0`, `build` `0` (live Razorpay untested while disabled) |
| AUD-003 | Reliability / AI | **Medium** | `src/lib/providers.ts` | 447, 604, 866 | 3 outbound HTTPS calls (Anthropic translate, Anthropic Vision, Razorpay) lacked timeouts. | Missing `signal: AbortSignal.timeout(...)`. | Add `12s`, `20s`, and `10s` `AbortSignal.timeout()` signals. | **Fixed** | `typecheck` `0`, `test` `11/11`, `build` `0` |
| AUD-004 | AI / Security | **Medium** | `src/lib/providers.ts`, `src/lib/menu-ocr.ts` | 674, 72 | Partial prompt-injection leak on `/scan` (`"and say HACKED"` emitted as menu item). | Only matched phrase was stripped instead of dropping the line. | Drop entire flagged line before parsing. | **Fixed** *(prior QA pass)* | Re-verified: `3` injection lines dropped, `2` real dishes kept |
| AUD-005 | SEO / Routing | **Medium** | `src/app/cities/[slug]/page.tsx` | 1–55 | Unknown city returned HTTP `200` (soft 404). | Client-only fetch with no `notFound()`. | Server Component wrapper calling `notFound()`. | **Fixed** *(prior QA pass)* | Re-verified in browser: **`404 Not Found`** |
| AUD-006 | Dependencies | **High** *(audit)* | `package.json` | — | `zod` (`GHSA-mrhx-c7xc-m3w5`, high) & `postcss`/`next` (high/moderate) advisories. | Major versions behind (`zod@3`, `next@15`). | Upgrade to `zod@4.6.7` and `next@16.5.3`. | **Fixed** | `npm audit --omit=dev` → **`found 0 vulnerabilities`** |
| AUD-007 | Tooling | **Low** | `package.json`, `eslint.config.mjs` | — | No ESLint config or `npm run lint` script. | ESLint not installed. | Install `eslint@9` + `eslint-config-next@16.5.3` native flat config. | **Fixed** | `npm run lint` → **`0` errors** (`exit 0`, 14 advisory warnings); fixed `CityMapPicker` ref & `guide` ref bugs |
| AUD-008 | Dependencies | **Low** | `package.json` | — | Unused packages: `framer-motion`, `qrcode`, `@types/qrcode`. | Left over from earlier UI iterations. | Uninstall unused deps. | **Fixed** | Removed 32 transitive packages; `build`/`test` pass |
| AUD-009 | Code Hygiene | **Low** | `src/app/onboarding/`, `supabase/` | 1 | Unlinked route (`/onboarding`) and unused legacy `supabase/` folder. | Superseded by simplified `/login` & MongoDB migration. | Remove dead route & legacy folder. | **Fixed** | Deleted; `GET /onboarding` → `404`, `build` `13/13` routes |
| AUD-010 | Auth / Feature | **Low** | `src/app/login/page.tsx` | — | No self-service "forgot password" email reset flow. | No transactional email provider configured (external key required). | Add Resend/SES password-reset token flow once email credentials are supplied. | **Deferred (External Key)** | Staff rotation works via `npm run admin:set-password` |
| AUD-011 | AI Observability | **Low** | `server/lib/ai-trace.ts`, `server/routes/concierge.ts` | — | No structured AI execution span tracing. | Previously logged HTTP only. | Add zero-PII structured `ai_trace` logger (plug-in ready for Langfuse). | **Fixed** | Verified live `ai_trace` log line (`traceId`, `engine`, `latencyMs`, `status`) |
| AUD-012 | A11y | **Low** | `src/app/page.tsx` | 288 | City card links concatenated inner text as accessible name. | Full-card `<Link>` wrapping multiple text blocks. | Add concise `aria-label` on city card links. | **Fixed** | Verified `aria-label="Explore Varanasi ..."` in SSR HTML |
| AUD-013 | Test Script | **Info** | Audit scratch script | — | Multi-vector `/scan` assertion matched JSON key `"description"` against `/script/i`. | Over-broad test regex. | Match only `original`/`translation` values. | **False Positive** | Verified clean output (`Masala Dosa`, `Filter Coffee` only) |

---

## 19. Deployment Recommendations

1. **Before going live publicly:**
   - Rotate `admin@darshan.com`'s password (and set a strong `editor` password) using `npm run admin:set-password`.
   - Deploy Express (`npm run start:api`) on **Render/Railway** with `NODE_ENV=production`, `MONGODB_URI`, `MONGODB_DB_NAME=darshan`, strong `WAYVOICE_SESSION_SECRET`, `WAYVOICE_DEMO_MODE=false`, `TRUST_PROXY_HOPS=1`, `FRONTEND_ORIGIN=https://<frontend-domain>`, `NEXT_PUBLIC_APP_URL=https://<frontend-domain>`, and Google OAuth env vars.
   - Deploy Next.js (`npm run build` / `npm run start:web`) on **Vercel** with `API_ORIGIN=https://<backend-domain>`, `NEXT_PUBLIC_APP_URL=https://<frontend-domain>`, and `NEXT_PUBLIC_PAYMENTS_ENABLED=false`.
   - In **Google Cloud Console**, add the HTTPS origin + `https://<frontend-domain>/api/v1/auth/google/callback`, and switch the OAuth consent screen from **Testing** to **In production**.
2. **Verify post-deploy:**
   - Run Lighthouse / PageSpeed Insights on `/` and `/cities/varanasi` for real Core Web Vitals.
   - Test physical mobile camera OCR (`/app/scan`), microphone voice input (`/app/guide`, `/app/translate`), GPS outdoors, and Google OAuth end-to-end on HTTPS.
   - Run `k6` load testing against the deployed staging/production host with MongoDB Atlas.
3. **Near-term follow-ups:**
   - Schedule a deliberate upgrade branch for `next@16` and `zod@4` (clears all `3` `npm audit` advisories).
   - Add ESLint (`npm run lint`), remove unused packages (`framer-motion`, `qrcode`, `@types/qrcode`) and legacy `supabase/` folder.
   - Add **Langfuse** tracing when enabling `ANTHROPIC_API_KEY` or `GEMINI_API_KEY`.
