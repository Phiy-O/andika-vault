# Admin Profile Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Add separate Admin Profile settings for admin name, role, and avatar, without changing public About content.

**Architecture:** Store `adminName`, `adminRole`, and existing `adminAvatarUrl` in the current `SiteSetting` key/value flow. Add an Admin Profile tab that uses the existing settings context and `ImageUploader`. Admin layout reads admin fields; public About keeps `aboutName` and `aboutRole`.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zod, Prisma 7, Cloudinary.

**Spec:** `docs/superpowers/specs/2026-12-07-admin-profile-settings-design.md`

## Global Constraints

- No Prisma migration.
- No new dependency.
- Keep `requireAdmin()` on settings mutation.
- Keep `adminAvatarUrl` validated with existing `safeUrlString`.
- Empty avatar keeps initials fallback.
- Public About fields and public avatar rendering stay unchanged.
- Use existing `ImageUploader` and shared settings save action.
- Never use U+2014 in new text.

## Review Focus

- Missing or blank admin name and role must fall back to stable display values in admin chrome.
- Existing stored settings without new admin fields must load defaults without breaking validation.
- Admin Profile edits must not alter `aboutName` or `aboutRole`.
- Avatar upload, removal, and initials fallback must work from new tab.
- Saved values must appear in sidebar and navbar after one save.

---

### Task 1: Add separate admin profile settings data

**Files:**
- Modify: `src/lib/validations/site-settings.ts`
- Modify: `app/admin/layout.tsx`
- Create: `scripts/test-admin-profile-settings.ts`
- Modify: `package.json`

**Interfaces:**
- Produces `SiteSettings.adminName: string`.
- Produces `SiteSettings.adminRole: string`.
- Admin layout profile reads `settings.adminName` and `settings.adminRole`, with fallbacks `Studio Admin` and `Content Manager`.

- [ ] **Step 1: Write failing test**

Create `scripts/test-admin-profile-settings.ts`. Assert:

```ts
import assert from "node:assert/strict";
import {
  SITE_SETTINGS_DEFAULTS,
  siteSettingsSchema,
} from "../src/lib/validations/site-settings";

const parsed = siteSettingsSchema.parse(SITE_SETTINGS_DEFAULTS);
assert.equal(parsed.adminName, "Andika Piyo");
assert.equal(parsed.adminRole, "Full-stack Developer");
assert.equal(parsed.aboutName, "Andika");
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
```

- [ ] **Step 2: Run test and verify failure**

Run: `pnpm exec tsx scripts/test-admin-profile-settings.ts`

Expected: FAIL because `adminName` and `adminRole` do not exist in the schema/defaults.

- [ ] **Step 3: Add schema/default fields**

In `src/lib/validations/site-settings.ts`, add `adminName: z.string().min(1)` and `adminRole: z.string().min(1)` under admin settings. Add defaults `"Andika Piyo"` and `"Full-stack Developer"`.

- [ ] **Step 4: Read separate fields in admin layout**

In `app/admin/layout.tsx`, use trimmed `settings.adminName` and `settings.adminRole` before fallback. Keep `avatarUrl` unchanged. Do not change public page data flow.

- [ ] **Step 5: Run focused test and checks**

Run:

```bash
pnpm exec tsx scripts/test-admin-profile-settings.ts
pnpm exec tsc --noEmit
```

Expected: test prints `admin profile settings tests passed`; TypeScript exits 0.

- [ ] **Step 6: Add test script and commit**

Add `test:admin-profile-settings` to `package.json` and append it to the existing `test` chain. Commit:

```bash
git add src/lib/validations/site-settings.ts app/admin/layout.tsx scripts/test-admin-profile-settings.ts package.json
git commit -m "feat: add separate admin profile settings"
```

---

### Task 2: Add Admin Profile settings tab

**Files:**
- Create: `components/admin/settings/forms/AdminProfileForm.tsx`
- Modify: `components/admin/settings/SettingsPage.tsx`
- Modify: `scripts/test-admin-avatar-ui.ts` or create `scripts/test-admin-profile-ui.ts`

**Interfaces:**
- Consumes `useSettings()`, `settings.adminName`, `settings.adminRole`, `settings.adminAvatarUrl`, and `updateField`.
- Produces visible tab labeled `Admin Profile` with name, role, and square avatar uploader.

- [ ] **Step 1: Write failing UI source test**

Create `scripts/test-admin-profile-ui.ts` and assert source contains:

```ts
assert.match(form, /settings\.adminName/);
assert.match(form, /settings\.adminRole/);
assert.match(form, /settings\.adminAvatarUrl/);
assert.match(form, /aspect="square"/);
assert.match(settingsPage, /tabId="admin-profile"/);
assert.match(settingsPage, /Admin Profile/);
```

- [ ] **Step 2: Run test and verify failure**

Run: `pnpm exec tsx scripts/test-admin-profile-ui.ts`

Expected: FAIL because new form and tab do not exist.

- [ ] **Step 3: Build `AdminProfileForm`**

Reuse existing `InputField`, `FormField`, `ImageUploader`, and styling patterns from `AboutForm`. Render:

- `InputField` label `Nama Admin`, ID `adminName`, bound to `settings.adminName`.
- `InputField` label `Peran Admin`, ID `adminRole`, bound to `settings.adminRole`.
- `ImageUploader` value `settings.adminAvatarUrl`, update key `adminAvatarUrl`, label `Upload foto profil`, `aspect="square"`.
- Helper text: `Tampil di sidebar dan navbar admin. Profil publik tidak berubah.`

- [ ] **Step 4: Add tab and panel**

In `SettingsPage.tsx`, import `AdminProfileForm`, add `Tabs.Trigger tabId="admin-profile"` labeled `Admin Profile`, and add matching `Tabs.Panel` rendering the form. Keep existing tabs and default contact tab.

- [ ] **Step 5: Run UI test and checks**

Run:

```bash
pnpm exec tsx scripts/test-admin-profile-ui.ts
pnpm exec tsc --noEmit
pnpm run lint
```

Expected: UI test passes, TypeScript exits 0, lint has no errors.

- [ ] **Step 6: Commit**

```bash
git add components/admin/settings/forms/AdminProfileForm.tsx components/admin/settings/SettingsPage.tsx scripts/test-admin-profile-ui.ts
git commit -m "feat: add admin profile settings tab"
```

---

### Task 3: Verify end-to-end behavior

**Files:**
- No planned product changes.

- [ ] **Step 1: Run focused tests**

```bash
pnpm exec tsx scripts/test-admin-profile-settings.ts
pnpm exec tsx scripts/test-admin-profile-ui.ts
pnpm exec tsx scripts/test-admin-avatar.ts
pnpm exec tsx scripts/test-cloudinary-settings.ts
```

- [ ] **Step 2: Run full verification**

```bash
pnpm test
pnpm exec tsc --noEmit
pnpm run lint
$envFile = "C:\Coding\PROJECTS\andika-vault\.env"; Get-Content $envFile | ForEach-Object { if ($_ -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') { [Environment]::SetEnvironmentVariable($matches[1], $matches[2].Trim('"').Trim("'"), 'Process') } }; pnpm run build
```

Expected: tests, typecheck, and build exit 0; lint has no errors. Existing warnings may remain.

- [ ] **Step 3: Inspect diff and commit verification notes**

Confirm no public About component or Prisma schema changed. Confirm `git status --short` contains only intentional files.
