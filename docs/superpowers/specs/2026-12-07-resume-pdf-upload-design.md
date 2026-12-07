# Resume PDF Upload Design

## Intent
Replace manual resume URL editing with PDF upload through existing signed Cloudinary flow. Let admin remove stored resume. Public pages must not link to dummy resume when no file exists; show corner notice instead.

## Goals
- Accept PDF upload from Resume / CV settings.
- Store returned Cloudinary URL in existing `resumeUrl` site setting.
- Allow removing resume from settings.
- Remove fallback `/resume/dummy-resume.pdf` from public resume links.
- Show public corner notice beginning with `Sorry` when resume is absent.
- Preserve server authorization, Zod validation, Cloudinary cleanup references, and responsive accessibility.

## Non-goals
- Database schema change.
- New upload service or dependency.
- Support for non-PDF resume files.
- Replacing existing Cloudinary signature infrastructure.

## Constraints
- Use existing `/api/cloudinary/signature` flow and client upload patterns.
- Resume URL may be empty after removal, so validation must allow empty value.
- Admin mutation remains protected by `requireAdmin()`.
- Public pages must handle missing settings safely.
- Existing resume file can remain in `public/resume/`; code must stop using it as fallback.

## Approaches
1. Reuse signed Cloudinary upload, selected. Smallest diff, matches existing media flow, keeps secrets server-side.
2. Upload through app server. Rejected because it adds proxy code, memory use, and timeout risk.
3. Keep manual URL plus upload. Rejected because it preserves confusing state and unnecessary validation paths.

## Design
`ResumeCVForm` uses the existing client upload helper with a PDF-only file picker. On successful upload, it writes the Cloudinary URL into `resumeUrl` through existing settings state. A remove control clears `resumeUrl`; settings save remains the persistence boundary. The form shows current file state, upload progress, validation errors, and remove action.

Public resume consumers always render the resume CTA. When a PDF exists, the CTA is a link. When no PDF exists, it is a button. Pressing that button shows a corner notice starting with `Sorry, resume hasn't been added yet.` The notice is not shown permanently on page load and auto-dismisses.

Cloudinary cleanup continues treating site-setting URLs as references. Empty setting values are not references, so removed assets become eligible for existing cleanup behavior.

Cloudinary free accounts block direct PDF delivery with a 401 ACL error. Cloudinary raw PDF links therefore resolve through `app/api/resume`, which reads the configured resume and redirects to a one-hour signed Cloudinary download URL. The route is public, like the resume itself, and only serves the configured asset.

## Verification
Run focused resume/upload checks plus:
- `pnpm exec tsc --noEmit`
- `pnpm run lint`
- `pnpm run build`
