import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");

// The admin form must reuse the signed Cloudinary uploader and offer a way to
// clear the icon. The preset grid is gone: icons are uploaded manually now.
const skillForm = read("components/admin/SkillForm.tsx");
assert.match(
  skillForm,
  /from "@\/components\/admin\/ImageUploader"/,
  "SkillForm must reuse ImageUploader"
);
assert.match(skillForm, /<ImageUploader/, "SkillForm must render ImageUploader");
assert.match(
  skillForm,
  /onChange=\{setIconSrc\}/,
  "icon removal must go through the uploader"
);
assert.doesNotMatch(
  skillForm,
  /Hapus ikon/,
  "SkillForm must not duplicate the uploader's remove control"
);
assert.doesNotMatch(
  skillForm,
  /ICON_OPTIONS|selectIcon/,
  "SkillForm must not offer the preset SVG grid"
);

// Uploaded icons are Cloudinary assets. If skills are not part of the
// reference scan the nightly cleanup deletes them as orphans.
const cleanup = read("src/lib/cloudinary-cleanup.ts");
assert.match(cleanup, /prisma\.skill\.findMany/, "cleanup must scan skill icons as references");

// Replaced or deleted icons must be released after a successful save.
const skillsRoute = read("app/api/admin/skills/[id]/route.ts");
assert.match(
  skillsRoute,
  /cleanupCloudinaryImages/,
  "skill update/delete must clean up the old icon"
);

// Public icons use next/image without remotePatterns for Cloudinary, so they
// must stay unoptimized to render uploaded URLs and SVGs in production.
for (const file of ["components/skills/SkillsSection.tsx", "components/about/AboutSkills.tsx"]) {
  const source = read(file);
  const iconImage = source.slice(source.indexOf("src={skill.iconSrc}"));
  assert.match(
    iconImage.slice(0, 400),
    /unoptimized/,
    `${file}: skill icon must be unoptimized`
  );
}

console.log("skill icon upload tests passed");
