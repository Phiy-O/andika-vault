import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const form = readFileSync(
  "components/admin/settings/forms/AdminProfileForm.tsx",
  "utf8"
);
const about = readFileSync(
  "components/admin/settings/forms/AboutForm.tsx",
  "utf8"
);
const settingsPage = readFileSync("components/admin/settings/SettingsPage.tsx", "utf8");

assert.match(form, /settings\.adminName/);
assert.match(form, /settings\.adminRole/);
assert.match(form, /settings\.adminAvatarUrl/);
assert.match(form, /aspect="square"/);
assert.match(settingsPage, /tabId="admin-profile"/);
assert.match(settingsPage, /Admin Profile/);
assert.doesNotMatch(about, /settings\.adminAvatarUrl/);
assert.doesNotMatch(about, /Foto Profil Admin/);

console.log("admin profile UI tests passed");
