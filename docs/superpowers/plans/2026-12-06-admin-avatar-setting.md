# Admin Avatar Setting Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the owner change the admin dashboard avatar from site settings, with the image shown in the admin sidebar and navbar.

**Architecture:** Add `adminAvatarUrl` to the existing key/value site settings store. A small pure resolver decides between an image and an initials fallback. The admin layout passes the value into the existing admin profile object, and the settings form reuses the existing `ImageUploader`. Cloudinary cleanup learns about site setting images so the cron job does not delete the avatar.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zod, NextAuth v4, Cloudinary.

**Spec:** `docs/superpowers/specs/2026-12-06-admin-avatar-setting-design.md`

## Global Constraints

- Scope is admin only. Do not change the public blog author avatar or the About page portrait.
- No Prisma schema change and no new dependency.
- Keep `requireAdmin()` on the settings mutation path.
- Validate avatar input with the existing `safeUrlString`.
- Use the existing layered architecture: action, service, repository, Prisma.
- Never use the long dash character U+2014 in any new text.
- Verification commands: `pnpm exec tsc --noEmit`, `pnpm run lint`, `pnpm run build`, `pnpm exec tsx scripts/test-admin-avatar.ts`, `pnpm exec tsx scripts/test-cloudinary-settings.ts`.

## Review Focus

- An empty avatar value must render the initials fallback, not a broken image or a stale default.
- The Cloudinary cron job must treat `SiteSetting` image URLs and inline HTML as referenced, or it deletes the uploaded avatar after 24 hours.
- Cloudinary and SVG avatar URLs must work with `next/image` without a new remote pattern.
- Saving settings must refresh the admin layout so the sidebar and navbar update without losing form state.
- Multi-word and single-word names must produce stable initials.

---

### Task 1: Add the avatar setting and resolver

**Files:**
- Create: `src/lib/admin-avatar.ts`
- Create: `scripts/test-admin-avatar.ts`
- Modify: `src/lib/validations/site-settings.ts:20-41,61-79`
- Modify: `package.json` scripts

**Interfaces:**
- Produces: `adminInitials(name: string): string`
- Produces: `resolveAdminAvatar(name: string, value: string): AdminAvatar`
- Produces: `type AdminAvatar = { kind: "image"; src: string } | { kind: "initials"; text: string }`
- Produces: `SITE_SETTINGS_DEFAULTS.adminAvatarUrl: string`

- [ ] **Step 1: Write the failing test**

Create `scripts/test-admin-avatar.ts` with these assertions:

```ts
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm exec tsx scripts/test-admin-avatar.ts`

Expected: FAIL because `adminAvatarUrl` is missing from the parsed settings or `../src/lib/admin-avatar` does not exist.

- [ ] **Step 3: Implement the schema and resolver**

In `src/lib/validations/site-settings.ts`, add to `siteSettingsSchema`:

```ts
adminAvatarUrl: safeUrlString,
```

Add to `SITE_SETTINGS_DEFAULTS`:

```ts
adminAvatarUrl: "/images/andika-profile.png",
```

Create `src/lib/admin-avatar.ts` with the exact exported signatures listed under Interfaces. Move the existing initials logic from `AdminSidebar` into `adminInitials`. `resolveAdminAvatar` trims the value and returns an image view when non-empty, otherwise an initials view.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm exec tsx scripts/test-admin-avatar.ts`

Expected: `admin avatar tests passed`

- [ ] **Step 5: Add the package script**

In `package.json`, add:

```json
"test:admin-avatar": "tsx scripts/test-admin-avatar.ts",
```

Append `pnpm run test:admin-avatar` to the `test` chain after `test:about-pillars`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/validations/site-settings.ts src/lib/admin-avatar.ts scripts/test-admin-avatar.ts package.json
git commit -m "feat: add admin avatar setting and resolver"
```

---

### Task 2: Render the configured avatar in the admin chrome

**Files:**
- Modify: `app/admin/layout.tsx:11-15`
- Modify: `components/admin/AdminSidebar.tsx:20-23,52-57,69,155-162`
- Modify: `components/admin/AdminNavbar.tsx:131-138`

**Interfaces:**
- Consumes: `resolveAdminAvatar`, `adminInitials` from `src/lib/admin-avatar.ts`
- Produces: `AdminProfile` gains `avatarUrl: string`

- [ ] **Step 1: Pass the setting into the profile**

In `app/admin/layout.tsx`, extend the profile object passed to `AdminSidebar` and `AdminNavbar` with `avatarUrl: settings?.adminAvatarUrl?.trim() ?? ""`.

- [ ] **Step 2: Update the sidebar**

In `components/admin/AdminSidebar.tsx`:

- Add `avatarUrl: string` to `AdminProfile`.
- Remove the local `initials` function and import `adminInitials` and `resolveAdminAvatar`.
- Keep the top-left brand square using `adminInitials(profile.name)`.
- Replace the hardcoded footer `<Image src="/images/andika-profile.png" ... />` with the resolved view.
- Image branch: same `next/image` props and classes, plus `unoptimized`.
- Initials branch: `grid size-8 shrink-0 place-items-center rounded-full border-2 border-line bg-foreground font-space text-[10px] font-bold text-background`.

- [ ] **Step 3: Update the navbar**

In `components/admin/AdminNavbar.tsx`, replace the hardcoded avatar image with the resolved view:

- Image branch: `next/image`, `width={32}`, `height={32}`, `unoptimized`, `className="size-8 rounded-full object-cover"`.
- Initials branch: `grid size-8 place-items-center rounded-full bg-foreground font-space text-[10px] font-bold text-background`.
- Keep the link to `/admin/settings`, the `aria-label`, and the `title`.

- [ ] **Step 4: Verify types and lint**

Run: `pnpm exec tsc --noEmit`

Expected: exit code 0.

Run: `pnpm run lint`

Expected: no new errors; pre-existing warnings are acceptable.

- [ ] **Step 5: Commit**

```bash
git add app/admin/layout.tsx components/admin/AdminSidebar.tsx components/admin/AdminNavbar.tsx
git commit -m "feat: render admin avatar from settings"
```

---

### Task 3: Add the avatar uploader to settings

**Files:**
- Modify: `components/admin/ImageUploader.tsx:21-31,69-71`
- Modify: `components/admin/settings/forms/AboutForm.tsx:278-352`
- Modify: `components/admin/settings/hooks/useSettings.tsx:1-7,52-72`

**Interfaces:**
- Consumes: `settings.adminAvatarUrl`, `updateField("adminAvatarUrl", value)`
- Produces: `ImageUploader` accepts `aspect?: "video" | "certificate" | "square"`

- [ ] **Step 1: Add the square aspect to the uploader**

In `components/admin/ImageUploader.tsx`, extend the `aspect` prop type with `"square"`. In the preview frame class, map `"square"` to `aspect-square`, keep `"certificate"` on `aspect-[4/3]`, and keep the default on `aspect-video`.

- [ ] **Step 2: Add the avatar control to the About tab**

In `components/admin/settings/forms/AboutForm.tsx`, at the top of `SectionCard`, add a full width `FormField` with:

```tsx
<FormField label="Foto Profil Admin" className="md:col-span-2">
  <div className="max-w-44">
    <ImageUploader
      value={settings.adminAvatarUrl}
      onChange={(url) => updateField("adminAvatarUrl", url)}
      label="Upload foto profil"
      aspect="square"
    />
  </div>
  <p className="mt-2 max-w-xl text-sm text-muted">
    Tampil di sidebar dan navbar admin. Kosongkan untuk memakai inisial nama.
  </p>
</FormField>
```

Import `ImageUploader` from `@/components/admin/ImageUploader`.

- [ ] **Step 3: Refresh the admin chrome after save**

In `components/admin/settings/hooks/useSettings.tsx`, import `useRouter` from `next/navigation`, read `const router = useRouter()` in `SettingsProvider`, and call `router.refresh()` after `showToast("Pengaturan berhasil disimpan")` and before `return true`. Add `router` to the `saveSettings` dependency array.

- [ ] **Step 4: Verify types and lint**

Run: `pnpm exec tsc --noEmit`

Expected: exit code 0.

Run: `pnpm run lint`

Expected: no new errors.

- [ ] **Step 5: Commit**

```bash
git add components/admin/ImageUploader.tsx components/admin/settings/forms/AboutForm.tsx components/admin/settings/hooks/useSettings.tsx
git commit -m "feat: edit admin avatar from settings"
```

---

### Task 4: Protect setting images from Cloudinary cleanup

**Files:**
- Create: `src/lib/cloudinary-references.ts`
- Create: `scripts/test-cloudinary-settings.ts`
- Modify: `src/lib/cloudinary-cleanup.ts:10-37,70-102`
- Modify: `package.json` scripts

**Interfaces:**
- Produces: `collectSettingReferences(settings: Array<{ value: string }>): { urls: string[]; bodies: string[] }`

- [ ] **Step 1: Write the failing test**

Create `scripts/test-cloudinary-settings.ts`:

```ts
import assert from "node:assert/strict";

async function main() {
  process.env.CLOUDINARY_CLOUD_NAME = "demo";
  const { collectSettingReferences } = await import(
    "../src/lib/cloudinary-references"
  );

  const result = collectSettingReferences([
    { value: "/images/andika-profile.png" },
    {
      value:
        "https://res.cloudinary.com/demo/image/upload/v123/andika-vault/avatar.png",
    },
    {
      value:
        '<p><img src="https://res.cloudinary.com/demo/image/upload/v123/andika-vault/inline.png" /></p>',
    },
  ]);

  assert.deepEqual(result.urls, [
    "https://res.cloudinary.com/demo/image/upload/v123/andika-vault/avatar.png",
  ]);
  assert.equal(result.bodies.length, 3);
  assert.ok(
    result.bodies.some((body) => body.includes("andika-vault/inline")),
    "inline image URLs stay in the body reference list"
  );

  console.log("cloudinary settings tests passed");
}

main();
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm exec tsx scripts/test-cloudinary-settings.ts`

Expected: FAIL because `../src/lib/cloudinary-references` does not exist.

- [ ] **Step 3: Implement the reference collector**

Create `src/lib/cloudinary-references.ts`:

```ts
import { publicIdFromUrl } from "./cloudinary";

export function collectSettingReferences(
  settings: Array<{ value: string }>
): { urls: string[]; bodies: string[] } {
  const urls: string[] = [];
  const bodies: string[] = [];

  for (const { value } of settings) {
    if (publicIdFromUrl(value)) urls.push(value);
    bodies.push(value);
  }

  return { urls, bodies };
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm exec tsx scripts/test-cloudinary-settings.ts`

Expected: `cloudinary settings tests passed`

- [ ] **Step 5: Wire settings into both cleanup functions**

In `src/lib/cloudinary-cleanup.ts`:

- Import `collectSettingReferences`.
- In `cleanupOrphanCloudinaryImages`, add `prisma.siteSetting.findMany({ select: { value: true } })` to the `Promise.all`.
- Destructure the result as `settings`.
- After the existing entity loops, call `const settingRefs = collectSettingReferences(settings)`, pass `settingRefs.urls` to `addUrl`, and push `settingRefs.bodies` into `bodies`.
- In `cleanupCloudinaryImages`, do the same with `addReference` in place of `addUrl`.

- [ ] **Step 6: Add the package script**

In `package.json`, add:

```json
"test:cloudinary-settings": "tsx scripts/test-cloudinary-settings.ts",
```

Append `pnpm run test:cloudinary-settings` to the `test` chain after `test:admin-avatar`.

- [ ] **Step 7: Verify types**

Run: `pnpm exec tsc --noEmit`

Expected: exit code 0.

- [ ] **Step 8: Commit**

```bash
git add src/lib/cloudinary-references.ts scripts/test-cloudinary-settings.ts src/lib/cloudinary-cleanup.ts package.json
git commit -m "fix: keep site setting images out of cloudinary cleanup"
```

---

### Task 5: Full verification

- [ ] **Step 1: Run the focused tests**

Run: `pnpm exec tsx scripts/test-admin-avatar.ts`

Expected: `admin avatar tests passed`

Run: `pnpm exec tsx scripts/test-cloudinary-settings.ts`

Expected: `cloudinary settings tests passed`

- [ ] **Step 2: Run the full checks**

Run: `pnpm exec tsc --noEmit`

Expected: exit code 0.

Run: `pnpm run lint`

Expected: no errors.

Run: `pnpm run build`

Expected: exit code 0 and `/admin/settings` still present in the route list.

- [ ] **Step 3: Manual browser check**

1. Start `pnpm dev`.
2. Sign in and open `/admin/settings`.
3. In the "Profil / About" tab, upload an avatar and save.
4. Confirm the sidebar footer and navbar show the new image without a page reload.
5. Remove the avatar and save. Confirm the initials fallback appears in both places.
6. Restore the avatar.

- [ ] **Step 4: Report**

Summarize changed files, verification output, and any remaining limitation, such as the old Cloudinary asset being removed by the cron job only after it is no longer referenced.
