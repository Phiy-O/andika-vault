import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function read(path: string): string {
  return readFileSync(path, "utf8");
}

const publicFiles = [
  "app/page.tsx",
  "app/about/page.tsx",
  "app/blog/page.tsx",
  "app/blog/[slug]/page.tsx",
  "app/contact/page.tsx",
  "app/not-found.tsx",
  "app/projects/[slug]/page.tsx",
  "components/content/ContentPage.tsx",
  "components/content/PageHero.tsx",
  "components/layout/Navbar.tsx",
  "components/layout/Footer.tsx",
  "components/layout/WhatsAppFab.tsx",
  "components/home/HomeHero.tsx",
  "components/home/HomeApproach.tsx",
  "components/home/HomeCapabilities.tsx",
  "components/home/HomeWriting.tsx",
  "components/home/HomeMilestones.tsx",
  "components/home/HomeContactSection.tsx",
  "components/projects/HomeProjectsSection.tsx",
  "components/projects/ProjectsContent.tsx",
  "components/blog/HomeBlogSection.tsx",
  "components/blog/BlogContent.tsx",
  "components/achievements/AchievementsContent.tsx",
  "components/certificates/HomeCertificatesSection.tsx",
  "components/contact/ContactForm.tsx",
  "components/blog/detail/ArticleHeader.tsx",
  "components/blog/detail/ArticleFooter.tsx",
  "components/blog/detail/ArticleSidebar.tsx",
  "components/blog/detail/RelatedDispatches.tsx",
];

function main(): void {
  const css = read("app/globals.css");
  const projects = read("components/projects/ProjectsContent.tsx");
  const achievements = read("components/achievements/AchievementsContent.tsx");

  assert.match(css, /@layer base\s*{[\s\S]*h1,[\s\S]*h6\s*{/m, "heading defaults must live in Tailwind base layer");
  for (const token of [
    "--public-background",
    "--public-surface",
    "--public-foreground",
    "--public-muted",
    "--public-accent",
    "--public-success",
    "--public-line",
  ]) {
    assert.match(css, new RegExp(`${token}:`), `${token} must be defined`);
  }
  assert.match(css, /--color-public-background:\s*var\(--public-background\)/, "public background must be a Tailwind color token");

  assert.match(projects, /fontSize:\s*"clamp\(/, "projects hero must use responsive heading size");
  assert.match(projects, /<div className="flex min-w-0 flex-col gap-12/, "projects hero column must allow mobile shrinking");
  assert.doesNotMatch(projects, /fontSize:\s*"64px"/, "projects hero must not use fixed mobile-breaking size");

  assert.match(achievements, /fontSize:\s*"clamp\(/, "achievements hero must use responsive heading size");
  assert.match(achievements, /<section className="grid grid-cols-1 gap-6 border-b-2 border-\[#1b1b1b\] pb-10 lg:grid-cols-12">/, "achievements hero grid must stay one column on mobile");
  assert.match(achievements, /<div className="flex min-w-0 flex-col gap-12/, "achievements hero column must allow mobile shrinking");
  assert.match(achievements, /<div className="flex min-w-0 flex-wrap items-center gap-1\.5"/, "achievements hero badges must wrap inside mobile width");
  assert.match(achievements, /min-w-0 break-words border-2 border-\[#1b1b1b\] bg-\[#fffdf7\] px-2\.5 py-0\.5 shadow-\[2px_2px_0_#1b1b1b\]/, "achievement archive badge must shrink, wrap, and match eyebrow height");
  for (const [path, label] of [
    ["app/about/page.tsx", "about"],
    ["components/achievements/AchievementsContent.tsx", "achievements"],
    ["components/projects/ProjectsContent.tsx", "projects"],
    ["components/blog/BlogContent.tsx", "blog"],
  ] as const) {
    assert.match(
      read(path),
      /border-2 border-\[#1b1b1b\] bg-\[#fffdf7\] px-2\.5 py-0\.5 shadow-\[2px_2px_0_#1b1b1b\]/,
      `${label} eyebrow badge must match the eyebrow height`,
    );
  }
  assert.match(read("components/home/HomeHero.tsx"), /border border-\[#1b1b1b\] bg-\[#fffdf7\] px-2 py-\[3px\]/, "home eyebrow badge must match the eyebrow height");
  assert.match(read("app/contact/page.tsx"), /border border-\[#1b1b1b\] bg-\[#f6f3f2\] px-2 py-\[3px\]/, "contact eyebrow badge must match the eyebrow height");
  assert.doesNotMatch(achievements, /fontSize:\s*"64px"/, "achievements hero must not use fixed mobile-breaking size");
  assert.match(achievements, /fontSize:\s*"36px"[\s\S]*?lineHeight:\s*"40px"/, "featured achievement title must use compact leading");
  assert.match(achievements, /fontSize:\s*"20px"[\s\S]*?lineHeight:\s*"26px"/, "achievement card title must use compact leading");
  assert.match(achievements, /className=\{`\$\{border\} min-w-0 flex h-full w-full/, "achievement cards must shrink within mobile grid");

  for (const path of publicFiles) {
    const source = read(path);
    for (const legacyColor of ["#1d1d1b", "#f46d66", "#595652", "#f4ebdc"]) {
      assert.doesNotMatch(source, new RegExp(legacyColor, "i"), `${path} must use canonical public palette instead of ${legacyColor}`);
    }
  }

  console.log("public design consistency tests passed");
}

main();
