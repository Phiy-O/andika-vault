import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function read(path: string): string {
  return readFileSync(path, "utf8");
}

function main(): void {
  const css = read("app/globals.css");
  assert.match(
    css,
    /\.public-view :is\(h1,h2,h3,h4,h5,h6\)/,
    "public headings share one font rule"
  );
  assert.match(
    css,
    /font-family:\s*var\(--font-fraunces\)/,
    "the heading rule uses the display font"
  );

  for (const path of [
    "components/layout/PublicShell.tsx",
    "app/page.tsx",
    "app/not-found.tsx",
    "app/auth/login/page.tsx",
    "components/content/ContentPage.tsx",
    "components/content/PageHero.tsx",
  ]) {
    assert.ok(
      read(path).includes("public-view"),
      `${path} must opt its headings into the display font`
    );
  }

  assert.ok(
    !read("app/admin/layout.tsx").includes("public-view"),
    "admin layout must not use the public heading font"
  );

  console.log("public heading tests passed");
}

main();
