# Resume PDF Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace manual resume URL editing with PDF-only signed Cloudinary upload, removable settings state, and public missing-resume notification.

**Architecture:** Reuse existing admin-guarded Cloudinary signature route, extending it for `raw` uploads required by PDF assets. Add a small client upload helper for PDFs and update `ResumeCVForm` to store the returned URL in existing settings state. Render a shared server-side notice on public pages when `resumeUrl` is empty, with the homepage passing its already-loaded settings to avoid a second read.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zod, Cloudinary signed uploads, existing site settings store.

**Spec:** `docs/superpowers/specs/2026-12-07-resume-pdf-upload-design.md`

## Global Constraints

- Use existing `/api/cloudinary/signature` flow; never expose Cloudinary API secret.
- Upload only PDF files, with a 5 MB client-side limit matching existing image upload limits.
- Store returned Cloudinary URL in existing `resumeUrl` setting; no database schema change.
- Empty `resumeUrl` means no resume; never fall back to `/resume/dummy-resume.pdf`.
- Public notice copy must start with `Sorry, resume hasn't been added yet.`
- Preserve `ActionResult` shape, `requireAdmin()`, Zod validation, and Cloudinary setting-reference cleanup.
- Use `pnpm` commands only.

## Review Focus

- PDF upload must use Cloudinary `raw` resource type and `/raw/upload`, not image upload. Test signature response and client endpoint selection.
- Non-PDF files, oversized PDFs, and missing upload responses must fail without changing `resumeUrl`. Test helper validation.
- Remove must clear the setting and allow saving an empty value. Test schema and form behavior.
- Public pages must not render dummy resume URL or broken link when setting is empty. Test source wiring.
- Existing image uploads must continue receiving `image` resource type and `/image/upload`. Test backward compatibility.

---

### Task 1: Add PDF upload helper and raw Cloudinary signature support

**Files:**
- Modify: `app/api/cloudinary/signature/route.ts`
- Modify: `src/lib/cloudinary.ts`
- Create: `src/lib/upload-pdf.ts`
- Create: `scripts/test-resume-upload.ts`

**Interfaces:**
- Consumes: existing `getUploadSignature()`, existing admin guard, browser `File`.
- Produces: `uploadPdfFile(file: File): Promise<string>`, `isAcceptedPdf(file: File): boolean`, `MAX_PDF_SIZE_MB`, and signature response fields `{ resourceType: "raw" }` for PDF requests.

- [ ] **Step 1: Write failing focused checks**

Add `scripts/test-resume-upload.ts` with source-level assertions that:
- `upload-pdf.ts` accepts `application/pdf` only.
- `upload-pdf.ts` rejects non-PDF MIME types and files larger than 5 MB.
- `upload-pdf.ts` posts to `/raw/upload` and appends `resource_type: raw`.
- `app/api/cloudinary/signature/route.ts` accepts a raw upload request while preserving the default image path.
- `src/lib/cloudinary.ts` signs only `timestamp` and `folder`, keeping `resource_type` excluded from signed params.

- [ ] **Step 2: Run focused checks to verify failure**

Run: `pnpm exec tsx scripts/test-resume-upload.ts`

Expected: FAIL because PDF helper and raw signature behavior are absent.

- [ ] **Step 3: Implement minimal raw upload support**

Update `getUploadSignature(resourceType: "image" | "raw" = "image")` only if needed by route behavior, keeping signed payload unchanged. Update signature route to read a constrained query value, default to `image`, and return `resourceType`. Reject unsupported values with HTTP 400. Preserve admin authorization.

Create `src/lib/upload-pdf.ts` with:
- `MAX_PDF_SIZE_MB = 5`.
- `isAcceptedPdf(file: File): boolean` checking exact `application/pdf` MIME type.
- `uploadPdfFile(file: File): Promise<string>` validating type and size, requesting `/api/cloudinary/signature?resourceType=raw`, posting to `https://api.cloudinary.com/v1_1/{cloudName}/raw/upload`, appending `file`, `api_key`, `timestamp`, `signature`, `folder`, and `resource_type`, then returning `secure_url` or throwing an upload error.

- [ ] **Step 4: Run focused checks to verify pass**

Run: `pnpm exec tsx scripts/test-resume-upload.ts`

Expected: `resume upload tests passed`.

- [ ] **Step 5: Commit**

```bash
git add app/api/cloudinary/signature/route.ts src/lib/cloudinary.ts src/lib/upload-pdf.ts scripts/test-resume-upload.ts
git commit -m "feat: add signed resume PDF uploads"
```

### Task 2: Replace Resume / CV URL field with upload and remove controls

**Files:**
- Modify: `components/admin/settings/forms/ResumeCVForm.tsx`
- Modify: `src/lib/validations/site-settings.ts` only if current validation blocks empty resume values
- Modify: `package.json` to register focused test only if project test chain convention requires it
- Modify: `scripts/test-resume-upload.ts` to cover settings-form wiring

**Interfaces:**
- Consumes: `useSettings().settings`, `updateField`, `uploadPdfFile` from Task 1.
- Produces: Resume settings UI that updates `resumeUrl` only after successful PDF upload, exposes remove control that sets `resumeUrl` to `""`, and leaves persistence to existing `SettingsFormContent` save action.

- [ ] **Step 1: Extend failing focused checks**

Assert that `ResumeCVForm.tsx`:
- imports and calls `uploadPdfFile`.
- uses a hidden PDF file input with `accept="application/pdf"`.
- exposes a remove action that calls `updateField("resumeUrl", "")`.
- shows current resume state and upload/remove feedback.
- does not render an editable URL input.

Assert that `siteSettingsSchema.safeParse({ ...SITE_SETTINGS_DEFAULTS, resumeUrl: "" }).success` is true.

- [ ] **Step 2: Run focused checks to verify failure**

Run: `pnpm exec tsx scripts/test-resume-upload.ts`

Expected: FAIL because form still renders URL input and has no upload wiring.

- [ ] **Step 3: Implement form behavior**

Replace URL input with a PDF file picker. Keep local `isUploading` and `error` state. On file selection, call `uploadPdfFile`, then `updateField("resumeUrl", url)`. On failure, retain existing URL and show an accessible alert. Render current file as a link when non-empty, and a remove button that clears local setting state. Disable controls during upload. Use existing design tokens and no new dependency.

Keep empty `resumeUrl` valid. Do not delete Cloudinary assets from the browser; cleanup remains server-side after settings save.

- [ ] **Step 4: Run focused checks to verify pass**

Run: `pnpm exec tsx scripts/test-resume-upload.ts`

Expected: `resume upload tests passed`.

- [ ] **Step 5: Commit**

```bash
git add components/admin/settings/forms/ResumeCVForm.tsx src/lib/validations/site-settings.ts scripts/test-resume-upload.ts package.json
git commit -m "feat: manage resume PDF from settings"
```

### Task 3: Add click-triggered missing-resume notice and remove dummy fallback

**Files:**
- Create: `components/about/ResumeCta.tsx`
- Modify: `app/about/page.tsx`
- Create or modify: `scripts/test-resume-upload.ts`

**Interfaces:**
- Consumes: `resumeUrl: string | null | undefined`.
- Produces: `ResumeCta({ resumeUrl, className })`, rendering a link when a resume exists and a button that reveals a fixed accessible corner notice when it does not.

- [ ] **Step 1: Write failing public wiring checks**

Assert that:
- `ResumeCta` copy contains exact prefix `Sorry, resume hasn't been added yet.`.
- notice has `role="status"` or equivalent accessible status semantics and does not block page controls.
- the missing-resume notice is not permanently visible on load and appears from a button click.
- `app/about/page.tsx` no longer contains `/resume/dummy-resume.pdf` and uses `ResumeCta`.

- [ ] **Step 2: Run focused checks to verify failure**

Run: `pnpm exec tsx scripts/test-resume-upload.ts`

Expected: FAIL because no interactive resume component exists and About still uses dummy fallback.

- [ ] **Step 3: Implement public behavior**

Create a small client component that renders an anchor for an available resume and a button for a missing one. The missing-resume button toggles a fixed corner notice with exact copy beginning `Sorry, resume hasn't been added yet.`, `role="status"`, auto-dismiss, and a manual dismiss control. Keep the button visible and keyboard accessible. Remove the About fallback and render `ResumeCta` unconditionally.

- [ ] **Step 4: Run focused checks to verify pass**

Run: `pnpm exec tsx scripts/test-resume-upload.ts`

Expected: `resume upload tests passed`.

- [ ] **Step 5: Commit**

```bash
git add components/layout/ResumeUnavailableNotice.tsx components/layout/PublicShell.tsx app/page.tsx app/about/page.tsx scripts/test-resume-upload.ts
git commit -m "feat: show missing resume notice publicly"
```

### Task 4: Serve raw PDFs through a signed download route

**Files:**
- Create: `app/api/resume/route.ts`
- Modify: `src/lib/resume.ts`
- Modify: `src/lib/cloudinary.ts`
- Modify: `components/about/ResumeCta.tsx`
- Modify: `components/admin/settings/forms/ResumeCVForm.tsx`

Cloudinary free accounts return `401 deny or ACL failure` for direct raw PDF delivery. `getResumeHref` maps raw Cloudinary PDFs to `/api/resume`; that route reads the configured resume and redirects to a one-hour signed `private_download_url`. Direct local or non-Cloudinary URLs pass through unchanged. Verified end to end: route returns 307, signed URL returns 200 with `application/pdf`.

### Task 5: Verify full integration and cleanup compatibility

**Files:**
- Modify: `scripts/test-resume-upload.ts` only if verification assertions expose a regression.
- Modify: `src/lib/cloudinary-cleanup.ts` only if raw resume references are not protected by current setting-reference logic.
- Modify: `src/lib/cloudinary-references.ts` only if raw Cloudinary URL parsing is needed for resume cleanup.

**Interfaces:**
- Consumes: completed upload, settings, and public notice behavior.
- Produces: verified implementation with existing tests and build checks passing.

- [ ] **Step 1: Add cleanup compatibility check**

Assert that setting-reference collection preserves a Cloudinary raw resume URL as a reference, or update URL parsing to recognize `/raw/upload/` without weakening existing image URL checks.

- [ ] **Step 2: Run focused and existing checks**

Run:
```bash
pnpm exec tsx scripts/test-resume-upload.ts
pnpm run test:cloudinary-settings
pnpm exec tsc --noEmit
pnpm run lint
pnpm run build
```

Expected: all commands exit 0. Lint must not gain new warnings from this work.

- [ ] **Step 3: Inspect diff and status**

Run: `git diff --check` and `git status --short`.

Expected: no whitespace errors; only intended files changed.

- [ ] **Step 4: Commit any required compatibility fix**

```bash
git add src/lib/cloudinary-cleanup.ts src/lib/cloudinary-references.ts scripts/test-resume-upload.ts
git commit -m "test: verify resume Cloudinary cleanup references"
```

Skip commit when no compatibility fix is needed.
