import assert from "node:assert/strict";
import test from "node:test";
import {
  estimateReadingMinutes,
  isSafeHttpOrRelativeUrl,
  linesToArray,
  parseSafeVideoUrl,
  slugifyText,
} from "../src/lib/cms-utils.ts";
import {
  contactEnquiryCreateSchema,
  faqCreateSchema,
  jobApplicationCreateSchema,
  siteContentPatchSchema,
} from "../server/lib/cms-schemas.ts";

test("CMS URL validator allows https, http, relative paths and blocks XSS schemes", () => {
  assert.equal(isSafeHttpOrRelativeUrl("https://example.com/banner.jpg"), true);
  assert.equal(isSafeHttpOrRelativeUrl("http://localhost:3000/img.png"), true);
  assert.equal(isSafeHttpOrRelativeUrl("/api/v1/cms/media/img_123"), true);
  assert.equal(isSafeHttpOrRelativeUrl(""), true);
  assert.equal(isSafeHttpOrRelativeUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpOrRelativeUrl("data:text/html,<script>alert(1)</script>"), false);
  assert.equal(isSafeHttpOrRelativeUrl("//evil.example/x.js"), false);
});

test("CMS video parser embeds YouTube/Vimeo safely and rejects unsafe URLs", () => {
  assert.deepEqual(parseSafeVideoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), {
    kind: "iframe",
    src: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
  });
  assert.deepEqual(parseSafeVideoUrl("https://vimeo.com/12345678"), {
    kind: "iframe",
    src: "https://player.vimeo.com/video/12345678",
  });
  assert.deepEqual(parseSafeVideoUrl("https://cdn.example.com/intro.mp4"), {
    kind: "video",
    src: "https://cdn.example.com/intro.mp4",
  });
  assert.equal(parseSafeVideoUrl("javascript:alert(1)"), null);
});

test("CMS slug, reading time, and line helpers normalize text safely", () => {
  assert.equal(slugifyText("Why Verified Citations Matter!"), "why-verified-citations-matter");
  assert.equal(estimateReadingMinutes("word ".repeat(420)), 2);
  assert.deepEqual(linesToArray("one\n\n  two  \r\nthree"), ["one", "two", "three"]);
});

test("CMS Zod schemas enforce valid input and reject malicious URLs", () => {
  assert.equal(
    siteContentPatchSchema.safeParse({ home_hero_banner_url: "javascript:alert(1)" }).success,
    false
  );
  assert.equal(
    contactEnquiryCreateSchema.safeParse({
      name: "Meera",
      email: "meera@example.com",
      subject: "Partnership",
      message: "Hello, we would like to collaborate on a city guide.",
    }).success,
    true
  );
  assert.equal(
    jobApplicationCreateSchema.safeParse({
      full_name: "Rohan",
      email: "rohan@example.com",
      phone: "9876543210",
      portfolio_url: "https://example.com/portfolio",
      cover_letter: "Excited to contribute to Darshan heritage tools.",
    }).success,
    true
  );
  assert.equal(
    faqCreateSchema.safeParse({ question: "How does it work?", answer: "Open Guide and tap mic." })
      .success,
    true
  );
});
