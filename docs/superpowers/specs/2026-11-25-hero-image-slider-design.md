# Hero Image Slider — Short Design

## Intent
Replace the single static hero image on the homepage with the three newly added
photos, shown as a self-advancing crossfade slideshow so the hero feels alive
without adding visual noise.

## Why
The user added three new 4:3 photos (`andika-photo1.jpg` … `andika-photo3.jpg`)
and wants them featured in the hero, changing automatically every 5 seconds.

## Goals
- Show all three new photos in the existing hero frame.
- Crossfade between them on a 5-second interval.
- Preserve the existing structured-playful neobrutalist frame, border, shadow,
  and mono caption bar.
- Keep the hero text server-rendered; limit client JS to the slider itself.

## Non-goals / Anti-goals
- No new dependencies or libraries.
- No change to hero copy, layout, or page-level data flow.
- No generic carousel look (pills, heavy shadows, gradients).

## Constraints
- Existing stack: Next.js 16 App Router, React 19, Tailwind CSS v4, `next/image`.
- `@/*` alias maps to repo root; home components live in `components/home/`.
- Follow `AGENTS.md` design direction and `frontend-ui-engineering` skill.
- All three source images are 2400×1792 (~4:3), matching the current
  `aspect-[4/3]` frame, so `object-cover` needs no cropping compromise.

## Approaches
1. **Crossfade in an isolated client component — chosen.** A small
   `HeroImageSlider.tsx` client component owns the interval and renders the
   framed card. `HomeHero` stays a server component. Crossfade suits the
   editorial style and avoids layout shift; no new deps.
2. **Horizontal slide — rejected.** More motion than the design direction calls
   for and risks layout shift/overflow.
3. **Make all of `HomeHero` a client component — rejected.** Moves static,
   server-renderable content to the client unnecessarily.

## How (decided)
- New file `components/home/HeroImageSlider.tsx` with `"use client"`.
- `useState` for active index (starts at 0); `useEffect` sets a 5s `setInterval`
  that advances modulo 3; cleanup clears the interval.
- Stack all three `next/image` fills absolutely in the frame; toggle
  `opacity-100` / `opacity-0` with `transition-opacity duration-700`.
  `motion-reduce:transition-none` for reduced-motion users.
- Inactive slides get `aria-hidden`; active image keeps meaningful alt text.
- Caption `FIG. 0X` tracks the active slide.
- Three small square indicator buttons overlaid at bottom-left of the frame,
  keyboard accessible with `aria-label` and `aria-current`.
- Export from `components/home/index.ts`; `HomeHero` imports and renders it,
  dropping its direct `next/image` usage.

## Left to builder
- Exact class strings and ordering to match surrounding components.
- Verification via `pnpm exec tsc --noEmit`, `pnpm run lint`, `pnpm run build`.
