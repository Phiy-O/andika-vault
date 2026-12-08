# Skill Icon Upload and Delete Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the admin choose a preset skill icon, upload a custom one, or remove the icon entirely, while keeping Cloudinary assets correctly tracked.

**Architecture:** The admin form keeps the existing preset grid and adds the shared `ImageUploader` for custom uploads. `iconSrc` remains a single string, so no schema change is needed. Uploaded icons are Cloudinary assets, so skills must join the Cloudinary reference scan, and the skills API route must clean up replaced or deleted icons the same way blog, project, and certificate routes already do. Public icon renders switch to `unoptimized` so Cloudinary URLs and SVGs work in production.

**Tech Stack:** React 19 client form, Next.js 16 route handlers, Prisma 7, Cloudinary signed uploads, Tailwind CSS v4.

**Spec:** Approved in conversation (option A plus icon deletion).

## Global Constraints

- Reuse `ImageUploader` and the existing signed upload flow. Do not add a new upload API.
- No Prisma schema change: `Skill.iconSrc` is already a string.
- Accepted upload types and size follow `ACCEPTED_IMAGE_TYPES` and `MAX_IMAGE_SIZE_MB` (5 MB).
- Preserve the neobrutalist visual language and the existing editor components.
- Never delete a Cloudinary asset that another entity still references.

## Review Focus

- Uploading an icon, then selecting a preset: the custom value must be replaced, not merged.
- Uploading an icon, then removing it: `iconSrc` must become empty and the form must still save.
- Replacing a custom icon: the old asset must be deleted only after the save succeeds.
- Deleting a skill: its icon must be released to the cleanup, not leaked forever.
- Uploaded SVG icons: they must render on the public About and home skill sections.

---

### Task 1: Skill form icon picker, upload, and removal

**Files:**
- Modify: `components/admin/SkillForm.tsx`

**Interfaces:**
- Consumes: `ImageUploader({ value, onChange, label, aspect })` from `@/components/admin/ImageUploader`.

- [ ] **Step 1: Import the shared uploader**

Add `import { ImageUploader } from "@/components/admin/ImageUploader";`.

- [ ] **Step 2: Track preset vs custom icons**

Add `const isCustomIcon = iconSrc.length > 0 && !iconSrc.startsWith("/icons/skills/");`. Keep `selectIcon(key)` setting both `iconKey` and the preset path. Add `setCustomIcon(url)` that sets `iconSrc` and clears `iconKey`, and `clearIcon()` that clears both.

- [ ] **Step 3: Render upload and remove controls**

Under the preset grid, add a divider, an `ImageUploader` with `value={isCustomIcon ? iconSrc : ""}`, `onChange={setCustomIcon}`, `aspect="square"`, and a remove button visible whenever `iconSrc` is set that calls `clearIcon()`.

- [ ] **Step 4: Verify**

Run: `pnpm exec tsc --noEmit; pnpm exec eslint components/admin/SkillForm.tsx`
Expected: no output, exit code 0.

### Task 2: Cloudinary reference tracking for skills

**Files:**
- Modify: `src/lib/cloudinary-cleanup.ts`

- [ ] **Step 1: Include skill icons in the reference scans**

In both `cleanupOrphanCloudinaryImages` and `cleanupCloudinaryImages`, add `prisma.skill.findMany({ select: { iconSrc: true } })` to the parallel queries and call the existing `addUrl` / `addReference` helper with each `iconSrc`.

### Task 3: Clean up replaced and deleted skill icons

**Files:**
- Modify: `app/api/admin/skills/[id]/route.ts`

- [ ] **Step 1: Clean up on update**

Read the existing skill before `updateSkill(id, body)`. After a successful update, if the new `iconSrc` differs from the old one, `await cleanupCloudinaryImages([old.iconSrc])`.

- [ ] **Step 2: Clean up on delete**

Read the skill before deleting it, then after a successful delete `await cleanupCloudinaryImages([old.iconSrc])`.

### Task 4: Public icon rendering

**Files:**
- Modify: `components/skills/SkillsSection.tsx`
- Modify: `components/about/AboutSkills.tsx`

- [ ] **Step 1: Add `unoptimized` to both icon `Image` elements**

Required because `res.cloudinary.com` is not in `next.config.ts` `images.remotePatterns` and SVGs are not optimized by default.

### Task 5: Regression test and verification

**Files:**
- Create: `scripts/test-skill-icon-upload.ts`
- Modify: `package.json` (add `test:skill-icon-upload` and include it in `test`)

- [ ] **Step 1: Assert the wiring**

Assert that `SkillForm.tsx` imports and renders `ImageUploader`, that `cloudinary-cleanup.ts` references `skill`, that the skills `[id]` route calls `cleanupCloudinaryImages`, and that both public skill components use `unoptimized`.

- [ ] **Step 2: Run the checks**

Run: `pnpm exec tsc --noEmit; pnpm run lint; pnpm run test:skill-icon-upload; pnpm run build`
Expected: all pass.

- [ ] **Step 3: Render locally**

Request `/admin/skills/new` against the running dev server with a valid admin session and confirm HTTP 200 with the upload control present.

- [ ] **Step 4: Commit**

```bash
git add components/admin/SkillForm.tsx src/lib/cloudinary-cleanup.ts "app/api/admin/skills/[id]/route.ts" components/skills/SkillsSection.tsx components/about/AboutSkills.tsx scripts/test-skill-icon-upload.ts package.json
git commit -m "feat: upload and remove custom skill icons"
```
