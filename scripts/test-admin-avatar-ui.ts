import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const uploader = readFileSync("components/admin/ImageUploader.tsx", "utf8");
const about = readFileSync(
  "components/admin/settings/forms/AboutForm.tsx",
  "utf8"
);
const settings = readFileSync(
  "components/admin/settings/hooks/useSettings.tsx",
  "utf8"
);

assert.match(uploader, /aspect\?: "video" \| "certificate" \| "square"/);
assert.match(uploader, /aspect === "square"[\s\S]*"aspect-square"/);
assert.match(about, /settings\.adminAvatarUrl/);
assert.match(about, /aspect="square"/);
assert.match(settings, /router\.refresh\(\)/);

console.log("admin avatar UI tests passed");
