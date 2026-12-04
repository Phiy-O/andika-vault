# Contact Page Reference Layout Restore Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore `/contact` to its approved reference layout while preserving contact submission behavior and dynamic site settings.

**Architecture:** Revert only accidental presentation changes in `app/contact/page.tsx`. Restore the full-width content wrapper, approved left schematic/logistics/channel column, right form column, and original spacing. Leave `ContactForm.tsx`, API behavior, validation, settings lookup, and unrelated modified files untouched.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-17-contact-figma-design.md`

## Global Constraints

- Contact scope only.
- Preserve form validation, submission, success, error, settings email, and social URLs.
- No new dependency.
- No temporary Figma asset URLs.
- Keep semantic labels, keyboard focus, and mobile stacking.
- Do not overwrite unrelated user changes in current working tree.

## Review Focus

- Full-width reference composition remains intact instead of a narrow `max-w-4xl` inner canvas.
- Desktop grid keeps schematic/logistics/channels left and form right.
- Mobile layout stacks without clipped controls or horizontal overflow.
- Missing social URLs remain non-links with existing fallback labels.
- Contact form source and API behavior remain unchanged.

---

### Task 1: Restore contact page composition

**Files:**
- Modify: `app/contact/page.tsx`
- Test: existing TypeScript, ESLint, build, and diff checks

**Interfaces:**
- Consumes: existing `getSiteSettings()` result and `ContactForm` component.
- Produces: existing `/contact` page structure with reference layout and unchanged dynamic channel behavior.

- [ ] **Step 1: Restore approved wrapper and grid classes**

  In `app/contact/page.tsx`, restore the wrapper from the approved contact implementation:
  - Replace `max-w-4xl mx-auto px-6 py-12 bg-[#fafafa]` with `mx-auto w-full px-[5.5vw] py-10`.
  - Replace the altered contact content grid with `mt-8 grid gap-6 lg:grid-cols-5`.
  - Set the channel column to `lg:col-span-2`.
  - Set the form column to `lg:col-span-3`.
  - Remove the `mb-12`, `lg:grid-cols-[3fr_2fr]`, and `max-w-lg mx-auto` presentation changes.
  - Keep all telemetry, heading, schematic, logistics, channels, protocol, archive CTA, settings values, and link behavior unchanged.

- [ ] **Step 2: Run focused static checks**

  Run:

  ```bash
  pnpm exec tsc --noEmit
  pnpm exec eslint app/contact/page.tsx components/contact/ContactForm.tsx
  git diff --check
  ```

  Expected: all commands pass with no new errors, and diff contains only the contact page layout restore plus the approved plan file.

- [ ] **Step 3: Run production build**

  Run:

  ```bash
  pnpm run build
  ```

  Expected: build completes successfully.

- [ ] **Step 4: Review responsive layout and source scope**

  Confirm at 320px, 768px, 1024px, and 1440px that the contact content stacks cleanly, form controls remain visible, and reference hierarchy remains intact. Confirm `components/contact/ContactForm.tsx` and contact API source remain behaviorally unchanged.

- [ ] **Step 5: Commit**

  ```bash
  git add app/contact/page.tsx docs/superpowers/plans/2026-12-05-contact-page-restore.md
  git commit -m "fix: restore contact page reference layout"
  ```
