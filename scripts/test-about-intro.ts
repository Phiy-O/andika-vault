import assert from "node:assert/strict";
import { SITE_SETTINGS_DEFAULTS } from "../src/lib/validations/site-settings";
import { resolveAboutIntroHtml } from "../src/lib/about-intro";

function main(): void {
  const emptyEditorValue = '<p class="lexkit-paragraph"><br /></p>';
  assert.equal(
    resolveAboutIntroHtml(emptyEditorValue),
    `<p>${SITE_SETTINGS_DEFAULTS.aboutIntro}</p>`,
    "empty editor content falls back to the default intro"
  );

  assert.equal(
    resolveAboutIntroHtml(""),
    `<p>${SITE_SETTINGS_DEFAULTS.aboutIntro}</p>`,
    "empty string falls back to the default intro"
  );

  const richText = resolveAboutIntroHtml(
    '<p>Hello <strong>world</strong> and <a href="https://example.com">links</a>.</p>'
  );
  assert.ok(richText.includes("<strong>world</strong>"), "valid markup is kept");
  assert.ok(richText.includes('href="https://example.com"'), "safe links are kept");

  const unsafe = resolveAboutIntroHtml('<script>alert(1)</script><p>Safe text</p>');
  assert.ok(!unsafe.includes("<script"), "script tags are removed");
  assert.ok(!unsafe.includes("alert(1)"), "script content is removed");
  assert.ok(unsafe.includes("Safe text"), "safe text remains");

  console.log("about intro tests passed");
}

main();
