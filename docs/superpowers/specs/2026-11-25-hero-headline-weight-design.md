# Hero Headline Weight — Short Design

## Intent
Make the homepage hero headline `I BUILD THINGS / THAT MAKE SENSE.` visually bolder so it reads with the heavy editorial presence shown in the reference design.

## Why
The h1 already uses `font-black` (900), but `font-serif` resolves to Tailwind's default Georgia/Times stack, which has no true 900 weight. Browsers synthesize the weight, so the headline looks lighter than intended.

## Goals
- Give the headline a genuinely heavy letterform, not a faked bold.
- Keep the editorial serif character of the reference design.
- Limit the change to the hero headline — no other heading or body text changes.

## Anti-goals
- No change to copy, layout, tracking, size, or color.
- No new npm package; `next/font/google` is already used.
- No `-webkit-text-stroke` or other non-standard CSS hacks.

## Constraints
- Next.js 16 App Router, React 19, Tailwind CSS v4, `next/font/google` (see `app/layout.tsx`).
- `@theme inline` in `app/globals.css` defines font utilities (`--font-sans`, `--font-mono`, etc.).
- Follow `AGENTS.md` design direction (expressive editorial headings, neobrutalism).

## Approaches
1. **Fraunces variable display serif at 900 — chosen.** Load Fraunces via `next/font/google`, expose it as a `--font-display` Tailwind utility, and apply `font-display` to the hero h1 only. Real 900 weight, matches the reference, no new dependency.
2. **`-webkit-text-stroke` thickening — rejected.** Non-standard and can look muddy.
3. **Size/tracking increase — rejected.** Only perceived weight; risks crowding the two-column hero.

## How (decided)
- `app/layout.tsx`: import `Fraunces` from `next/font/google`, configure `variable: "--font-fraunces"`, `subsets: ["latin"]`, `display: "swap"` (variable font — no fixed `weight` list), and add its `.variable` to the `<html>` className.
- `app/globals.css`: add `--font-display: var(--font-fraunces);` inside `@theme inline`.
- `components/home/HomeHero.tsx`: change the h1 class from `font-serif` to `font-display`, leaving `font-black` and all other classes unchanged.

## Verification
- `pnpm exec tsc --noEmit`, `pnpm run lint`, `pnpm run build` (build also proves the Google font fetch succeeds).
- Visual check of the headline at mobile and desktop widths.
