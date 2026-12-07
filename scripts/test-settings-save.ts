import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");

// The form must wait for the saved settings before mounting: its editors
// capture their initial value once and would write defaults back on save.
const page = read("components/admin/settings/SettingsPage.tsx");
assert.match(page, /isLoading/, "settings form must wait for the saved settings");
assert.match(page, /SettingsWorkspace/, "settings form must render after loading");
assert.match(page, /role="status"/, "settings loading state must be announced");

// The admin layout reads the profile from the database and admin routes are
// statically cached, so saving settings must revalidate the admin layout or
// the sidebar/navbar keep the profile from the last build.
const action = read("src/actions/site-setting.ts");
assert.match(
  action,
  /console\.error\(/,
  "failed settings saves must log the real cause on the server"
);
assert.match(
  action,
  /revalidatePath\("\/admin", "layout"\)/,
  "saving settings must revalidate the admin layout"
);

const service = read("src/services/site-setting.ts");
assert.match(
  service,
  /withTransientRetry/,
  "settings writes must retry transient pooler failures"
);

// A failed admin render must keep the workspace shell instead of blanking it.
const adminError = read("app/admin/error.tsx");
assert.match(adminError, /"use client"/, "admin error boundary must be a client component");
assert.match(adminError, /role="alert"/, "admin error boundary must announce the failure");
assert.match(adminError, /retry/, "admin error boundary must offer a retry action");

console.log("settings save tests passed");
