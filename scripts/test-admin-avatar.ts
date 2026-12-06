import assert from "node:assert/strict";
import {
  SITE_SETTINGS_DEFAULTS,
  siteSettingsSchema,
} from "../src/lib/validations/site-settings";
import { adminInitials, resolveAdminAvatar } from "../src/lib/admin-avatar";

function main() {
  const parsed = siteSettingsSchema.parse(SITE_SETTINGS_DEFAULTS);
  assert.equal(parsed.adminAvatarUrl, "/images/andika-profile.png");

  assert.equal(
    siteSettingsSchema.safeParse({
      ...SITE_SETTINGS_DEFAULTS,
      adminAvatarUrl: "",
    }).success,
    true,
    "an empty avatar is allowed and renders initials"
  );
  assert.equal(
    siteSettingsSchema.safeParse({
      ...SITE_SETTINGS_DEFAULTS,
      adminAvatarUrl: "javascript:alert(1)",
    }).success,
    false,
    "unsafe URL schemes are rejected"
  );
  assert.equal(
    siteSettingsSchema.safeParse({
      ...SITE_SETTINGS_DEFAULTS,
      adminAvatarUrl:
        "https://res.cloudinary.com/demo/image/upload/v1/andika-vault/a.png",
    }).success,
    true,
    "Cloudinary URLs are allowed"
  );

  assert.deepEqual(
    resolveAdminAvatar("Andika Piyo", "https://example.com/a.png"),
    { kind: "image", src: "https://example.com/a.png" }
  );
  assert.deepEqual(resolveAdminAvatar("Andika Piyo", "   "), {
    kind: "initials",
    text: "AP",
  });
  assert.deepEqual(resolveAdminAvatar("Andika", ""), {
    kind: "initials",
    text: "AN",
  });
  assert.equal(adminInitials("   "), "ST");

  console.log("admin avatar tests passed");
}

main();
