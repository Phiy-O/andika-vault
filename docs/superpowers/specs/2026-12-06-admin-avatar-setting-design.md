# Admin Avatar Setting

## Intent

The avatar shown in the admin dashboard is hardcoded to `/images/andika-profile.png`. The owner wants to change it from the settings page without editing code or redeploying.

Scope is admin only. The public blog author avatar and the About page portrait stay unchanged.

## Goals

- Add an editable admin avatar image to site settings.
- Show the chosen image in both admin avatar locations: the sidebar footer and the top navbar.
- Reuse the existing upload flow, validation, and design system.
- Keep the current image as the default so existing behavior does not change.

## Non-goals

- No changes to the public article author avatar or the About portrait.
- No new database table or Prisma migration.
- No new dependencies.
- No avatar cropping or transformation UI.

## Approaches

1. Add `adminAvatarUrl` to the existing key/value `SiteSetting` store and edit it with the existing `ImageUploader`. Chosen. The admin layout already reads site settings for name and role, and the settings form already supports image uploads. No migration is needed.
2. Store the image on the auth `User` record. Rejected because credentials login does not use the adapter user for the session, and it would require a schema migration for a small change.
3. Keep a hardcoded path but allow overriding it through an environment variable. Rejected because it is not editable from the settings page and needs a redeploy to change.

## Design

- Add `adminAvatarUrl: safeUrlString` to `siteSettingsSchema`. `safeUrlString` already permits local paths, HTTPS URLs, and an empty value.
- Add `adminAvatarUrl: "/images/andika-profile.png"` to `SITE_SETTINGS_DEFAULTS`.
- Extend `AdminProfile` with `avatarUrl: string`. `app/admin/layout.tsx` passes `settings?.adminAvatarUrl?.trim() ?? ""`.
- `AdminSidebar` and `AdminNavbar` render the configured image. Use `next/image` with `unoptimized` so Cloudinary URLs and SVG uploads work without adding a remote pattern. When the value is empty, show the existing initials fallback instead of a broken image.
- In the "Profil / About" tab, add a full width avatar upload block using `ImageUploader`. Extend `ImageUploader` with a square aspect option and a compact preview width. Label it as the admin profile avatar and state where it appears.
- After a successful settings save, call `router.refresh()` so the server-rendered admin layout updates the avatar immediately.
- Update `cleanupOrphanCloudinaryImages` and `cleanupCloudinaryImages` to treat site setting values as referenced content. Without this, the Cloudinary cron job would delete the uploaded avatar after 24 hours because it does not scan `SiteSetting` today.
- Removing the avatar stores an empty string, which renders the initials fallback. The previous Cloudinary asset is left for the cron cleanup after it is no longer referenced.

## Verification

- `pnpm exec tsc --noEmit`
- `pnpm run lint`
- `pnpm run build`
- Confirm the settings schema parses the defaults, including the new key.
- Confirm `/admin/analytics` and other admin pages still load, and the avatar falls back cleanly when the setting is empty.

## Constraints

- Follow the existing layered architecture: action, service, repository, Prisma.
- Admin mutations keep `requireAdmin()` on the server.
- Validate all settings input with Zod on the server.
- Reuse shared components instead of duplicating upload markup.
- Never use the long dash character U+2014 in any new text.
