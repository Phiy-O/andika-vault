# Hero Image Slider Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single static homepage hero image with a 5-second crossfade slideshow over the three new photos, keeping the existing framed/captioned design.

**Architecture:** Extract the hero's framed image card into a new `"use client"` component that owns the timer and crossfade state; `HomeHero` remains a server component and renders it. All three 2400×1792 photos match the existing `aspect-[4/3]` frame, so `next/image` with `object-cover` needs no cropping compromise. No new dependencies.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, `next/image`, lucide-react (already installed).

**Spec:** `docs/superpowers/specs/2026-11-25-hero-image-slider-design.md`

## Global Constraints

- Use `pnpm` exclusively. Do not introduce npm/yarn/bun or new dependencies.
- `@/*` maps to the repository root; home components live in `components/home/`.
- Reuse existing tokens/utilities: cream `#f4ebdc`, surface `#fffdf7`, ink `#1d1d1b`, coral `#f46d66`; mono label pattern `font-mono text-[10px] font-bold uppercase tracking-[.1em]`.
- Keep the existing `border-2 border-[#1d1d1b]`, `bg-[#fffdf7]`, `shadow-[4px_4px_0_#1d1d1b]` card treatment and `aspect-[4/3]` frame.
- Do not add `"use client"` to `HomeHero`; only the slider component is client-side.
- No `any`; no new lint warnings.

## Review Focus

- `prefers-reduced-motion` → fade must be suppressed (`motion-reduce:transition-none`), content still advances. Verify with a code-review step in Task 1.
- Component unmount → `setInterval` must be cleared in `useEffect` cleanup; no state update after unmount. Verify with a code-review step in Task 1.
- Screen readers → inactive stacked images must be `aria-hidden`; only the active image exposes meaningful alt text; dots need accessible names and `aria-current`. Verify with a code-review step in Task 1.
- Source images are 4:3 → `object-cover` in the `aspect-[4/3]` frame must show them without distortion or letterboxing; only the initial image should carry `priority`. Verify with a code-review step in Task 1.
- Keyboard users → indicator dots must be real `<button>` elements, reachable by Tab, with visible focus rings and click-to-jump. Verify with a code-review step in Task 1.

---

### Task 1: Create `HeroImageSlider` client component

**Files:**
- Create: `components/home/HeroImageSlider.tsx`

**Interfaces:**
- Consumes: nothing from other tasks (self-contained).
- Produces: `HeroImageSlider` (no props) — a framed image card with a 5-second crossfade over `/images/andika-photo1.jpg`, `/images/andika-photo2.jpg`, `/images/andika-photo3.jpg`.

- [ ] **Step 1: Create the client component**

Write `components/home/HeroImageSlider.tsx` implementing:
- `"use client"` at the top.
- A module-level constant array of the three slide descriptors: `{ src, alt }` with alts describing each photo (gaming-themed portrait; tech-stack themed portrait; coding-doodle themed portrait of Andika). Module-level constants: `IMAGES`, `INTERVAL_MS = 5000`, `mono` label string copied verbatim from `HomeHero`.
- `useState<number>` for `active`, starting at `0`.
- `useEffect` with `const timer = setInterval(() => setActive((i) => (i + 1) % IMAGES.length), INTERVAL_MS)` and `return () => clearInterval(timer)`.
- Root element `<div className="border-2 border-[#1d1d1b] bg-[#fffdf7] p-3 shadow-[4px_4px_0_#1d1d1b]">`, matching the current card exactly.
- Inside, a `<div className="relative aspect-[4/3] overflow-hidden border-2 border-[#1d1d1b] bg-[#faf6ee]">` containing all three `next/image` elements with `fill`, `sizes="(max-width: 1024px) 90vw, 520px"`, `className="object-cover object-center transition-opacity duration-700 motion-reduce:transition-none"`, opacity toggled via `active === index ? "opacity-100" : "opacity-0"`. Give only index `0` `priority`; set `aria-hidden={active !== index}` on each image.
- Overlay three square indicator buttons at bottom-left of the frame (`absolute bottom-2 left-2 z-10 flex gap-1`), each a real `<button type="button">` with `aria-label={`Show photo ${index + 1}`}`, `aria-current={active === index}`, `onClick={() => setActive(index)}`, `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d1d1b]`, and active/inactive square styling (`h-2 w-2 border border-[#1d1d1b]`; active `bg-[#f46d66]`, inactive `bg-[#fffdf7]`).
- Caption row copied from `HomeHero`: `<div className={`${mono} flex justify-between px-1 pt-2 text-[#595652]`}>` with left `FIG. 0{active + 1} // DEV WORKSPACE SPEC` and right `SPEC • 2026` in the existing `bg-[#1d1d1b] px-1 text-[#faf6ee]` span.

- [ ] **Step 2: Review against the Review Focus list**

Read back the file and confirm each of the five Review Focus items is satisfied (reduced motion, interval cleanup, aria-hidden/labels/current, 4:3 cover + single priority, real focusable buttons). Fix inline if any is missing. There is no component-test framework in this repo, so this review plus the build in Task 2 is the verification.

- [ ] **Step 3: Commit**

```bash
git add components/home/HeroImageSlider.tsx
git commit -m "feat: add crossfading hero photo slider"
```

### Task 2: Wire the slider into `HomeHero`

**Files:**
- Modify: `components/home/HomeHero.tsx`
- Modify: `components/home/index.ts`

**Interfaces:**
- Consumes: `HeroImageSlider` from Task 1.
- Produces: unchanged `HomeHero({ resumeUrl }: { resumeUrl?: string | null })`.

- [ ] **Step 1: Replace the framed image markup in `HomeHero`**

In `components/home/HomeHero.tsx`:
- Remove the `import Image from "next/image";` line.
- Add `import { HeroImageSlider } from "./HeroImageSlider";`.
- Replace the entire right-hand `<div className="border-2 border-[#1d1d1b] bg-[#fffdf7] p-3 shadow-[4px_4px_0_#1d1d1b]">…</div>` block (including its nested image frame and caption row) with `<HeroImageSlider />`.
- Leave all left-column copy, links, and the `resumeUrl` CV link untouched.

- [ ] **Step 2: Export the new component**

In `components/home/index.ts`, add `export { HeroImageSlider } from "./HeroImageSlider";` (keep alphabetical/grouped order consistent with the existing exports).

- [ ] **Step 3: Verify with project tooling**

Run all three, in order:
```bash
pnpm exec tsc --noEmit
pnpm run lint
pnpm run build
```
Expected: all pass with no new errors or lint warnings. If `build` fails due to the pre-existing Supabase connection limit (`EMAXCONNSESSION`), report that explicitly rather than claiming success; `tsc` and `lint` results still stand.

- [ ] **Step 4: Commit**

```bash
git add components/home/HomeHero.tsx components/home/index.ts
git commit -m "feat: use photo slider in homepage hero"
```
