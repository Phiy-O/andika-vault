import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function source(file: string): string {
  return fs.readFileSync(path.join(process.cwd(), file), "utf8");
}

function main(): void {
  const page = source("app/contact/page.tsx");
  const css = source("app/globals.css");

  // Balanced desktop layout: both columns get equal width.
  assert.match(page, /lg:grid-cols-2/, "contact section must use equal desktop columns");
  assert.match(page, /contact-column/, "contact columns must share a min-width-safe class");
  assert.doesNotMatch(page, /lg:grid-cols-5|lg:grid-cols-\[2fr_1fr\]|lg:col-span-2|lg:col-span-3/, "contact section must not keep unequal desktop columns");

  // Headline and archive CTA are slightly smaller. Only font-size changes;
  // the global display font, weight, line-height, and tracking stay untouched.
  assert.match(page, /contact-headline/, "headline must use the scoped size class");
  assert.match(page, /contact-archive-title/, "archive heading must use the scoped size class");
  assert.match(css, /\.contact-headline\s*{[^}]*font-size:\s*clamp\(42px, 4\.4vw, 66px\)/, "contact headline size must be only slightly reduced");
  assert.match(css, /\.contact-archive-title\s*{[^}]*font-size:\s*clamp\(30px, 3\.6vw, 42px\)/, "archive heading size must be only slightly reduced");
  assert.doesNotMatch(page, /font-sans!|font-black!|text-3xl!|text-sm!|leading-\[\.9\]!|tracking-\[-\.06em\]!/, "contact headings must not force font, weight, tracking, or leading overrides");
  assert.doesNotMatch(css, /\.contact-headline\s*{[^}]*(font-family|font-weight|line-height|letter-spacing)/, "contact headline class must only change size");
  assert.doesNotMatch(css, /\.contact-archive-title\s*{[^}]*(font-family|font-weight|line-height|letter-spacing)/, "archive heading class must only change size");
  assert.doesNotMatch(page, /text-7xl|sm:text-7xl|text-6xl/, "headline must not use an oversized utility");
  assert.match(page, /sm:grid-cols-3/, "archive actions must use an even three-column grid");
  assert.match(page, /lg:w-\[31rem\]/, "archive action block must have a stable right-side width");
  assert.match(page, /shrink-0[^"]*lg:w-\[31rem\]/, "archive action block must not shrink below its stable width");
  assert.match(page, /lg:min-w-\[9\.5rem\]/, "archive actions must share an equal minimum width");

  // New network diagram replaces the old schematic illustration.
  assert.match(page, /Network%20Diagram%20Graphic%20Card\.svg/, "contact page must display the network diagram SVG");
  assert.doesNotMatch(page, /INCOMING<br \/>QUEUE/, "old schematic illustration must be removed");

  // Staged entrance and interactive-only motion.
  assert.match(page, /contact-entrance/, "contact page must expose entrance animation");
  assert.match(page, /contact-card/, "linked channel rows must share a hover motion class");
  assert.match(page, /href \? "contact-card" : "opacity-60"/, "only linked channel rows may animate");
  assert.doesNotMatch(page, /contact-network-diagram/, "static network diagram must not animate");
  assert.doesNotMatch(page, /contact-archive-row/, "static archive banner must not animate");

  // Motion implementation and reduced-motion fallback.
  assert.match(css, /\.contact-entrance/, "globals.css must define contact entrance animation");
  assert.match(css, /\.contact-card/, "globals.css must define linked-card motion");
  assert.doesNotMatch(css, /contact-network-reveal|contact-node-pulse|contact-figure|contact-archive-row/, "static boxes must not define motion");
  assert.match(css, /\.contact-column/, "globals.css must define shared column sizing");
  const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.match(reduced, /\.contact-entrance/, "reduced motion must disable contact entrance");
  assert.match(reduced, /\.contact-card/, "reduced motion must neutralize linked-card motion");

  // Form state transitions.
  const form = source("components/contact/ContactForm.tsx");
  assert.match(form, /contact-field/, "form fields must use the shared focus motion class");
  assert.match(form, /contact-submit/, "submit button must expose press motion");
  assert.match(form, /contact-form-error/, "error state must animate in");
  assert.match(form, /contact-success/, "success state must animate in");
  assert.match(form, /data-state=\{status\}/, "form must expose its state for styling");

  // Submission contract stays untouched.
  assert.match(form, /fetch\("\/api\/contact"/, "form must keep the existing contact endpoint");
  assert.match(form, /method: "POST"/, "form must keep the POST submission");
  assert.match(form, /new FormData\(form\)\.entries\(\)/, "form must keep serializing FormData");
  assert.match(form, /setStatus\("sent"\)/, "success state must remain");
  assert.match(form, /setStatus\("error"\)/, "error state must remain");
  assert.match(form, /role="alert"/, "error state must remain announced");
  assert.match(form, /role="status"/, "success state must remain announced");
  assert.match(form, /form\.reset\(\)/, "form must keep resetting after success");

  // Content stays intact.
  assert.match(page, /LET&apos;S TALK ABOUT/, "contact headline must remain");
  assert.match(page, /ContactForm/, "contact form must remain mounted");
  assert.match(page, /DISPATCH LOGISTICS/, "logistics panel must remain");
  assert.match(page, /PROTOCOL STATE VALIDATOR/, "protocol validator must remain");
  assert.match(page, /INSPECT REPOS/, "channel action labels must remain");
  assert.match(page, /settings\?\.githubUrl/, "configured social links must remain");
  assert.match(page, /settings\?\.linkedinUrl/, "configured professional link must remain");
  assert.match(page, /settings\?\.instagramUrl/, "configured broadcast link must remain");

  for (const text of [
    "SOURCE REPOSITORIES",
    "PROFESSIONAL NETWORK",
    "PUBLIC BROADCAST",
    "AVAILABILITY STATE",
    "BASE TIMEZONE",
    "GPG / PGP FINGERPRINT",
    "SPECIFICATION COMPLIANCE",
    "VERIFICATION INDEX",
    "REVIEW ARCHITECTURE ARCHIVES FIRST?",
    "PROJECTS ARCHIVE",
    "TECH DISPATCHES",
    "MILESTONES",
  ]) {
    assert.ok(page.includes(text), `contact content must keep ${text}`);
  }

  console.log("contact design tests passed");
}

main();
