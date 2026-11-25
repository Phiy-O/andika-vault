# Hero Headline Weight Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the homepage hero headline a genuinely heavy (900) editorial serif by loading Fraunces and applying it only to the h1.

**Architecture:** Register a new `--font-display` Tailwind utility backed by a `next/font/google` Fraunces variable font in the root layout, then swap the hero h1's `font-serif` class for `font-display`. No copy, layout, size, tracking, or color changes; no new npm dependency.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS v4, `next/font/google`.

**Spec:** `docs/superpowers/specs/2026-11-25-hero-headline-weight-design.md`

## Global Constraints

- Use `pnpm` exclusively; no new npm dependencies.
- `next/font/google` is already used in `app/layout.tsx` — follow its existing `variable` + `.variable` className pattern.
- Tailwind v4 fonts are registered via `@theme inline` in `app/globals.css` (no `tailwind.config.js`).
- Do not change hero copy, font size, tracking, line height, or color.
- Apply the new font to the hero h1 only.
- No `any`; no new lint warnings.

## Review Focus

- Google Fonts fetch at build time → `pnpm run build` must compile and fetch Fraunces successfully; if it fails for network reasons, report explicitly rather than claiming success.
- Real 900 weight → Fraunces is a variable font with a true 900 weight; the h1 must keep `font-black` so the 900 weight is actually requested. Verify by reading the final h1 class in the code-review step.
- Scope → `font-display` must appear only on the hero h1. Verify with `grep -R "font-display"` over `app/` and `components/`.
- Tailwind utility registration → `--font-display: var(--font-fraunces);` must exist inside `@theme inline`; verify with a read-back step.
- Responsive behavior → heavier glyphs must not cause overflow in the two-column hero at 320px. Verify the h1 keeps `max-w-[680px]` and the parent grid keeps `lg:grid-cols-[7fr_5fr]`; manual visual check is the remaining limitation.

---

### Task 1: Register Fraunces and apply it to the hero headline

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `components/home/HomeHero.tsx`

**Interfaces:**
- Consumes: existing font-variable pattern in `app/layout.tsx`; `@theme inline` block in `app/globals.css`; the hero h1 in `components/home/HomeHero.tsx`.
- Produces: a `font-display` Tailwind utility backed by `--font-fraunces`, applied to the hero h1.

- [ ] **Step 1: Load Fraunces in the root layout**

In `app/layout.tsx`, add `Fraunces` to the existing `next/font/google` import list and declare, next to the other font constants:

```ts
const display = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});
```

Do not pass a `weight` option — Fraunces is variable, and omitting it exposes the full weight range including 900. Add `${display.variable}` to the `<html>` className list in the root layout, keeping the existing variables.

- [ ] **Step 2: Register the Tailwind font utility**

In `app/globals.css`, inside the existing `@theme inline` block, add:

```css
--font-display: var(--font-fraunces);
```

Place it alongside `--font-sans`, `--font-mono`, `--font-space`, and `--font-jet`. Do not add any other CSS rules.

- [ ] **Step 3: Apply the font to the hero h1 only**

In `components/home/HomeHero.tsx`, change only the h1's class list: replace `font-serif` with `font-display`. Keep `font-black`, `text-5xl`, `sm:text-7xl`, `uppercase`, `leading-[.9]`, `tracking-[-.06em]`, `max-w-[680px]`, and the `id`/`aria-labelledby` attributes exactly as they are.

- [ ] **Step 4: Static review of Review Focus items**

Read back the three edited files and confirm:
- `font-black` is still on the hero h1 (real 900 requested from the variable font).
- `grep -R "font-display" app components` returns only the `@theme` registration and the single hero h1 usage.
- `--font-display: var(--font-fraunces);` is inside `@theme inline`, and `--font-fraunces` matches the `variable` option in `app/layout.tsx`.
- The hero h1 retains `max-w-[680px]` and its parent section retains `lg:grid-cols-[7fr_5fr]`.

This is the verification for the non-code-reviewable items; there is no component-test framework in this repo and adding one would violate the no-new-dependencies constraint.

- [ ] **Step 5: Verify with project tooling**

Run in order:
```bash
pnpm exec tsc --noEmit
pnpm run lint
pnpm run build
```
Expected: all pass, with no new lint warnings. The build must complete the Google Fonts fetch for Fraunces; if it fails due to network restrictions, report that explicitly rather than claiming a pass.

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/globals.css components/home/HomeHero.tsx docs/superpowers/specs/2026-11-25-hero-headline-weight-design.md docs/superpowers/plans/2026-11-25-hero-headline-weight.md
git commit -m "feat: use Fraunces 900 for hero headline"
```
