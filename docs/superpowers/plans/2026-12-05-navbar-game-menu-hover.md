# Navbar Game-Menu Hover Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace navbar underline hover feedback with animated rectangular game-menu outlines.

**Architecture:** Keep existing `navLinkClasses` in `components/layout/Navbar.tsx`. Replace underline pseudo-element utilities with an absolutely positioned rectangular pseudo-element, animated through transform/opacity. Apply same class to desktop and mobile links.

**Tech Stack:** Next.js, React, Tailwind CSS v4, existing CSS motion rules.

**Spec:** `docs/superpowers/specs/2026-12-05-navbar-game-menu-hover-design.md`

## Global Constraints

- No new dependency.
- Preserve navbar layout and link dimensions.
- Keep square corners.
- Preserve keyboard focus visibility.
- Respect reduced-motion behavior.
- Do not change Hire Me CTA or mobile drawer behavior.

## Review Focus

- Hover outline must not shift surrounding navbar layout: use pseudo-element, not animated border.
- Keyboard focus must show same rectangle: include `focus-visible` state.
- Mobile links must retain usable vertical spacing: preserve existing mobile padding.
- Reduced-motion users must still see selected state without animation: rely on existing global reduced-motion behavior or add explicit utility behavior.
- Rectangle must not intercept clicks: pseudo-element uses `pointer-events-none`.

---

### Task 1: Replace navbar underline with game-menu rectangle

**Files:**
- Modify: `components/layout/Navbar.tsx:18`
- Test: `scripts/test-navbar-hover.ts`
- Modify: `package.json` only if adding a focused test command is useful.

**Interfaces:**
- Consumes: existing `navLinkClasses` string used by desktop and mobile `<Link>` elements.
- Produces: same class string contract, with rectangular hover/focus feedback.

- [ ] **Step 1: Write failing source guard**

Add `scripts/test-navbar-hover.ts` using `node:assert/strict` and `node:fs`.
Assert `navLinkClasses` contains:
- `after:absolute`
- `after:border-2`
- `after:border-[#f16b5e]`
- `after:pointer-events-none`
- hover or focus visibility state that reveals pseudo-element
- no `after:bg-[#f16b5e]` underline rule

- [ ] **Step 2: Run guard and verify failure**

Run:

```bash
pnpm exec tsx scripts/test-navbar-hover.ts
```

Expected: FAIL because current navbar class uses coral background underline.

- [ ] **Step 3: Update `navLinkClasses`**

Replace underline utilities with a rectangle that:
- starts transparent or clipped;
- uses `after:absolute`, `after:inset-0`, `after:border-2`, `after:border-[#f16b5e]`, `after:pointer-events-none`;
- animates with opacity and transform or clip-path;
- reveals on `hover` and `focus-visible`;
- includes a restrained `before` or `after` offset shadow without changing layout;
- preserves current desktop and mobile padding;
- keeps existing text color and typography.

Use CSS utility classes only. Avoid JavaScript hover state.

- [ ] **Step 4: Run focused guard**

Run:

```bash
pnpm exec tsx scripts/test-navbar-hover.ts
```

Expected: PASS.

- [ ] **Step 5: Run verification**

Run:

```bash
pnpm exec tsc --noEmit
pnpm run lint
pnpm run build
```

Expected: typecheck and build pass; lint has no errors. Existing warnings may remain.

- [ ] **Step 6: Browser-check navbar**

Inspect desktop and mobile navbar at 320px and 1280px. Confirm:
- rectangle appears on hover;
- keyboard focus shows rectangle;
- no layout shift;
- mobile drawer links retain spacing;
- no horizontal overflow.
