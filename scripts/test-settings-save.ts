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

// A failed save must be visible in server logs, and transient pooler errors
// (Supabase) must be retried instead of failing the whole save.
const action = read("src/actions/site-setting.ts");
assert.match(
  action,
  /console\.error\(/,
  "failed settings saves must log the real cause on the server"
);

const service = read("src/services/site-setting.ts");
assert.match(
  service,
  /withTransientRetry/,
  "settings writes must retry transient pooler failures"
);

// The admin layout reads the profile from the database. If the route is
// prerendered at build time the sidebar/navbar keep the build-time profile
// even after settings are saved.
const adminLayout = read("app/admin/layout.tsx");
assert.match(
  adminLayout,
  /export const dynamic = "force-dynamic"/,
  "admin routes must render per request so the profile stays fresh"
);

console.log("settings save tests passed");
