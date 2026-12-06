# Admin Profile Settings Design

## Intent

Add separate admin profile controls in Settings so admin name, role, and avatar can be edited without changing public About content.

## User flow

Admin opens `/admin/settings`, selects `Admin Profile`, edits name, role, or photo, then clicks `Simpan Perubahan`. Saved values update admin sidebar and navbar after refresh.

## Data

Reuse existing key/value `SiteSetting` storage. Add:

- `adminName: string`
- `adminRole: string`
- `adminAvatarUrl: safeUrlString`

Defaults preserve current behavior:

- `adminName: "Andika Piyo"`
- `adminRole: "Full-stack Developer"`
- `adminAvatarUrl: "/images/andika-profile.png"`

Existing `aboutName` and `aboutRole` remain public About fields and stay unchanged.

## UI

Add `Admin Profile` tab to admin Settings with:

- Admin name input
- Admin role input
- Existing `ImageUploader` with square aspect
- Helper text explaining values affect admin sidebar and navbar only

Keep shared save action and existing server authorization and validation.

## Approaches

1. Separate admin fields, chosen. Correct scope, prevents admin edits from changing public content.
2. Reuse About fields. Rejected because admin and public content become coupled.
3. Separate tab with shared fields. Rejected because UI separation would hide data coupling.

## Constraints

- No Prisma migration.
- No new dependency.
- Keep `requireAdmin()` on settings mutation.
- Preserve empty avatar initials fallback.
- Preserve Cloudinary cleanup references.
- Do not modify public avatar rendering.
