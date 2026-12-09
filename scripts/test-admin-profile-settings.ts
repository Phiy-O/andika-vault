import assert from "node:assert/strict";
import {
  SITE_SETTINGS_DEFAULTS,
  siteSettingsSchema,
} from "../src/lib/validations/site-settings";

const parsed = siteSettingsSchema.parse(SITE_SETTINGS_DEFAULTS);
assert.equal(parsed.adminName, "Andika Piyo");
assert.equal(parsed.adminRole, "Full-stack Developer");
assert.equal(parsed.aboutName, "Andika Vio Pratama");
assert.equal(parsed.aboutRole, "Software Engineer");
assert.equal(
  siteSettingsSchema.safeParse({
    ...SITE_SETTINGS_DEFAULTS,
    adminName: "",
    adminRole: "",
  }).success,
  false
);
console.log("admin profile settings tests passed");
