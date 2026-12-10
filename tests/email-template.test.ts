import assert from "node:assert/strict";
import test from "node:test";
import { verificationEmailContent } from "@/lib/email";

test("verification email renders a branded responsive layout and plain-text alternative", () => {
  const link = "https://riko-store.vercel.app/api/auth/verify-email?token=abc&source=email";
  const content = verificationEmailContent("Mina", link);

  assert.match(content.html, /Riko Store/i);
  assert.match(content.html, /background-color:#087f5b/);
  assert.match(content.html, /role="presentation"/);
  assert.match(content.html, /Confirm your email/);
  assert.match(content.html, /href="https:\/\/riko-store\.vercel\.app\/api\/auth\/verify-email\?token=abc&amp;source=email"/);
  assert.match(content.text, /Hi Mina,/);
  assert.match(content.text, new RegExp(link.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(content.text, /expires in 24 hours/);
});

test("verification email escapes the recipient name before inserting it into HTML", () => {
  const content = verificationEmailContent('<img src=x onerror="alert(1)">', "https://riko-store.vercel.app/verify");

  assert.match(content.html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
  assert.doesNotMatch(content.html, /<img src=x onerror=/);
});
