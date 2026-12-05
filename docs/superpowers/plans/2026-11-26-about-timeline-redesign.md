# About Page Timeline Section Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild section 05 of the about page as the Figma vertical editorial timeline, keep timeline entries editable, add year, category, and deliverables fields, and show a designed empty state when no entries exist.

**Architecture:** Timeline data remains in `aboutTimeline` site settings. The schema and admin editor gain the new fields, a pure helper module normalizes legacy records, and a presentational `AboutTimeline` component renders either the reference structure or the empty state.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zod, Prisma 7, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-26-about-timeline-redesign-design.md`

## Global Constraints

- Use `pnpm` only.
- Do not add dependencies.
- Do not change sections other than 05 of the about page.
- Keep timeline titles and descriptions unchanged unless the user edits them in admin.
- Keep content server driven and validated by Zod.
- Update `SITE_SETTINGS_DEFAULTS` and the database `aboutTimeline` record together.
- Use a comma in the empty state sentence, never the long dash character U+2014.
- Verify with TypeScript, lint, tests, and build.

## Review Focus

- Legacy timeline JSON without `year`, `category`, or `deliverables`: parse must succeed with empty defaults, and admin editing must not crash.
- Empty timeline array: render the designed empty state with the exact user sentence instead of an empty list.
- Entries with missing individual fields: render title and description without empty badges or deliverables label.
- Admin edits must preserve all new fields on every save.
- Responsive layout: timeline guide and pins must not cause horizontal overflow on mobile.

---

### Task 1: Extend timeline schema and defaults

**Files:**
- Modify: `src/lib/validations/site-settings.ts:6,54-59`
- Create: `scripts/test-about-timeline.ts`
- Modify: `package.json:10-22`

**Interfaces:**
- Produces: `aboutTimelineItem` requires `{ title, description, year, category, deliverables }`, where `year` and `category` are strings and `deliverables` is an array of strings.
- Produces: `SITE_SETTINGS_DEFAULTS.aboutTimeline` keeps the four existing titles and descriptions and adds the four approved sets of year, category, and deliverables.

- [ ] **Step 1: Write the failing test** in `scripts/test-about-timeline.ts`

Assert `siteSettingsSchema.parse(SITE_SETTINGS_DEFAULTS).aboutTimeline` parses into four entries with these exact new fields:

| title | year | category | deliverables |
| --- | --- | --- | --- |
| `Learning the fundamentals` | `2018 to 2020` | `Academic` | `Foundations of algorithms`, `First systems experiments` |
| `Building full-stack products` | `2020 to 2022` | `Full-stack` | `Production web apps`, `Persistent data layers` |
| `Working with distributed systems` | `2022 to 2024` | `Architecture` | `Cloud pipelines`, `CI workflows` |
| `Exploring AI & interactive ideas` | `2024 to Present` | `AI Lab` | `Applied AI prototypes`, `Interactive experiments` |

Also assert that the original title and description of each entry are unchanged, and that JSON missing `year`, `category`, or `deliverables` fails `siteSettingsSchema`.

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm exec tsx scripts/test-about-timeline.ts`
Expected: FAIL because defaults and schema lack the new fields.

- [ ] **Step 3: Implement schema and defaults**

In `src/lib/validations/site-settings.ts`, change `aboutTimelineItem` to require `year: z.string().min(1)`, `category: z.string().min(1)`, and `deliverables: z.array(z.string().min(1))`. Replace the `timeline` constant with four entries using the exact table values and the unchanged original titles and descriptions.

Add `"test:timeline": "tsx scripts/test-about-timeline.ts"` to `package.json` and include it in the `test` chain after `test:pillars`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm run test:timeline`
Expected: prints `about timeline tests passed`.

- [ ] **Step 5: Commit**

`git add src/lib/validations/site-settings.ts scripts/test-about-timeline.ts package.json`
`git commit -m "test: define timeline card fields"`

---

### Task 2: Make timeline parsing and admin editing tolerant

**Files:**
- Modify: `src/lib/about-content.ts:12`
- Create: `src/lib/timeline-item.ts`
- Modify: `components/admin/settings/forms/AboutForm.tsx:12,207-231,303`

**Interfaces:**
- Consumes: `TimelineItem` shape from Task 1.
- Produces: `normalizeTimelineItem(raw: unknown): TimelineItem` and `buildTimelineItem(base: TimelineItem, patch: Partial<TimelineItem>): TimelineItem` from `src/lib/timeline-item.ts`.
- Produces: `aboutTimelineSchema` that parses legacy entries with empty `year`, `category`, and `deliverables` defaults.

- [ ] **Step 1: Add failing assertions for legacy data**

In `scripts/test-about-timeline.ts`, assert `parseAboutContent` with legacy timeline JSON missing the three new fields returns entries where `year` is an empty string, `category` is an empty string, and `deliverables` is an empty array. Assert `normalizeTimelineItem` returns the same normalized shape from raw legacy data.

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm exec tsx scripts/test-about-timeline.ts`
Expected: FAIL because `normalizeTimelineItem` does not exist and parsing returns undefined fields.

- [ ] **Step 3: Implement normalization and admin fields**

Update `aboutTimelineSchema` with `year: z.string().optional().default("")`, `category: z.string().optional().default("")`, and `deliverables: z.array(z.string()).optional().default([])`. Create `src/lib/timeline-item.ts` with `TimelineItem`, `createEmptyTimelineItem`, `normalizeTimelineItem`, `buildTimelineItem`, and `parseDeliverablesInput` for comma separated input. Update `AboutForm.tsx` so `TimelineItem` comes from the new module, `TimelineEditor` has inputs for year, category, and comma separated deliverables, every commit includes all five fields, and `createEmpty` uses `createEmptyTimelineItem`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm exec tsx scripts/test-about-timeline.ts`
Expected: prints `about timeline tests passed`.

- [ ] **Step 5: Commit**

`git add src/lib/about-content.ts src/lib/timeline-item.ts components/admin/settings/forms/AboutForm.tsx scripts/test-about-timeline.ts`
`git commit -m "fix: normalize timeline entries and edit new fields"`

---

### Task 3: Build the timeline component with empty state

**Files:**
- Create: `components/about/AboutTimeline.tsx`
- Modify: `scripts/test-about-timeline.ts`

**Interfaces:**
- Consumes: `AboutContent["timeline"]` from `src/lib/about-content.ts`.
- Produces: `AboutTimeline({ timeline }: { timeline: AboutContent["timeline"] })`, a server component. Exports `TIMELINE_EMPTY_MESSAGE` and `resolveTimelineAccent(index: number): string`.

- [ ] **Step 1: Add failing component assertions**

In `scripts/test-about-timeline.ts`, assert `TIMELINE_EMPTY_MESSAGE` equals `No industry experience yet, just me, my laptop, and cracking the whip on AI at 2 AM.` Assert `resolveTimelineAccent(0)` is `#f16b5e`, `resolveTimelineAccent(1)` is `#73b8ff`, `resolveTimelineAccent(2)` is `#00aa76`, and `resolveTimelineAccent(3)` is `#faf6ee`. Call `AboutTimeline({ timeline: [] })` and assert the returned element exists. Call `AboutTimeline` with one entry missing year, category, and deliverables and assert it does not throw.

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm exec tsx scripts/test-about-timeline.ts`
Expected: FAIL because the component module does not exist.

- [ ] **Step 3: Implement the component**

In `components/about/AboutTimeline.tsx`, render a vertical container with `pl-10` and an absolute `w-0.5 bg-foreground` guide at `left-3`. Each entry is a `li` with `gap-10`, a 16px square pin at `left-10`, a `flex flex-wrap gap-2` badge row containing year and category badges when present, an `h3` title, a body paragraph, and a mono `KEY DELIVERABLES:` line when `deliverables` is non-empty. Use accent colors from `resolveTimelineAccent`. When `timeline` is empty, render a bordered editorial card containing the mono label `STATUS // IN PROGRESS`, the badge `NO TIMELINE YET`, and `TIMELINE_EMPTY_MESSAGE`. Use existing design tokens and avoid horizontal overflow.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm exec tsx scripts/test-about-timeline.ts`
Expected: prints `about timeline tests passed`.

- [ ] **Step 5: Commit**

`git add components/about/AboutTimeline.tsx scripts/test-about-timeline.ts`
`git commit -m "feat: add editorial timeline cards and empty state"`

---

### Task 4: Wire the component and update database content

**Files:**
- Modify: `app/about/page.tsx:58`
- Temporary: create then delete `.update-timeline.ts`

**Interfaces:**
- Consumes: `AboutTimeline` from Task 3 and `content.timeline` from `parseAboutContent`.
- Produces: section 05 renders the new timeline.

- [ ] **Step 1: Replace inline timeline markup**

In `app/about/page.tsx`, import `AboutTimeline` from `../../components/about/AboutTimeline`. Replace the `content.timeline.map(...)` article list inside section 05 with `<AboutTimeline timeline={content.timeline} />`. Keep the section wrapper, header, heading, and intro paragraph unchanged.

- [ ] **Step 2: Update the database record**

Create a temporary `.update-timeline.ts` that writes `SITE_SETTINGS_DEFAULTS.aboutTimeline` to the `aboutTimeline` site setting via `basePrisma.siteSetting.upsert` and prints the saved value. Run `pnpm exec tsx .update-timeline.ts`, confirm the four new fields appear, then delete the file.

- [ ] **Step 3: Verify the rendered page**

Run the dev server if needed, then request `/about`. Confirm the response contains the four timelines titles, their year badges, `KEY DELIVERABLES:`, and the responsive guide classes. Confirm the page returns 200.

- [ ] **Step 4: Commit**

`git add app/about/page.tsx`
`git commit -m "feat: use redesigned timeline on about page"`

---

### Task 5: Full verification

**Files:** none.

- [ ] **Step 1: Run all checks**

Run in order:
`pnpm exec tsc --noEmit`
`pnpm run lint`
`pnpm test`
`pnpm run build`

Expected: TypeScript clean, lint 0 errors, all test suites pass including `test:timeline`, build succeeds.

- [ ] **Step 2: Report results**

Summarize changed files, verification results, and limitations.
