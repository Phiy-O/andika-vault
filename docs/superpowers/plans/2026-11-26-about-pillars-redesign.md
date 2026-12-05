# About Page Engineering Focus Cards Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign section 03 of the about page to match the Figma card structure and replace the three fields with development, artificial intelligence, and exploration, each with a representative icon.

**Architecture:** The cards stay driven by `aboutPillars` in site settings. The pillar schema gains `icon` and `stack`, the admin editor gains inputs for them, and a new presentational component maps icon names to `lucide-react` icons and renders the reference card layout.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Zod, lucide-react, Prisma 7, pnpm.

**Spec:** `docs/superpowers/specs/2026-11-26-about-pillars-redesign-design.md`

## Global Constraints

- Use `pnpm` only.
- Do not add dependencies.
- Do not change sections other than 03 of the about page.
- Keep content server driven and validated by Zod.
- Keep `SITE_SETTINGS_DEFAULTS` and the database `aboutPillars` record identical.
- Never use the long dash character U+2014 in any new text.

## Review Focus

- Existing installations with old pillar JSON lacking `icon` and `stack`: the schema must reject them so defaults are used, and the database record must be updated to the new shape.
- Admin edits to pillars: `PillarEditor` must preserve `icon` and `stack` when any field changes, otherwise valid saved data becomes invalid.
- Unknown icon names from admin input: the renderer must fall back to a neutral icon instead of crashing.
- Empty `stack` arrays: the card must render without a broken chip row.
- Responsive layout: one column on mobile, three columns from `md` upward, no overflow.

---

### Task 1: Extend pillar schema and defaults

**Files:**
- Modify: `src/lib/validations/site-settings.ts:5,49-53`
- Create: `scripts/test-about-pillars.ts`
- Modify: `package.json:10-22`

**Interfaces:**
- Produces: `aboutPillar` schema now requires `{ title, description, tag, icon, stack }`, where `icon` is one of `Code2`, `BrainCircuit`, `Compass` and `stack` is an array of non-empty strings.
- Produces: `SITE_SETTINGS_DEFAULTS.aboutPillars` contains the three approved fields with exact copy and chips.

- [ ] **Step 1: Write the failing test** in `scripts/test-about-pillars.ts`

Assert that `siteSettingsSchema.parse(SITE_SETTINGS_DEFAULTS).aboutPillars` parses into three objects with these exact values:

| title | tag | icon | stack |
| --- | --- | --- | --- |
| `Software Engineer` | `DEV // SOFTWARE` | `Code2` | `TypeScript`, `Next.js`, `PostgreSQL` |
| `Artificial Intelligence` | `AI // APPLIED` | `BrainCircuit` | `Python`, `LLM APIs`, `Evaluation` |
| `Exploration` | `LAB // EXPLORE` | `Compass` | `ESP32`, `Prototyping`, `Tooling` |

Also assert that JSON missing `icon` or `stack` fails `siteSettingsSchema`.

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm exec tsx scripts/test-about-pillars.ts`
Expected: FAIL because the current schema and defaults lack the new fields.

- [ ] **Step 3: Implement schema and defaults**

In `src/lib/validations/site-settings.ts`, change `aboutPillar` to require `icon: z.enum(["Code2", "BrainCircuit", "Compass"])` and `stack: z.array(z.string().min(1))`. Replace the `pillars` constant with the three approved entries. Write short descriptions that match the user's fields, for example:
- `Designing and shipping reliable applications with clean interfaces, typed APIs, and maintainable code.`
- `Building practical intelligence with data pipelines, model integration, and evaluation grounded in real use cases.`
- `Testing ideas across automation, hardware, and interfaces through small prototypes and measurable experiments.`

Add `"test:pillars": "tsx scripts/test-about-pillars.ts"` to `package.json` and include it in the `test` chain after `test:read-cache`.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm exec tsx scripts/test-about-pillars.ts`
Expected: prints `about pillars tests passed`.

- [ ] **Step 5: Commit**

`git add src/lib/validations/site-settings.ts scripts/test-about-pillars.ts package.json`
`git commit -m "test: define about pillar card content"`

---

### Task 2: Keep admin pillar editing valid

**Files:**
- Modify: `components/admin/settings/forms/AboutForm.tsx:11,128-161,248`

**Interfaces:**
- Consumes: `PillarItem` shape from Task 1.
- Produces: `PillarEditor` that preserves `icon` and `stack` on every `onUpdate`, and `createEmpty` that returns all five fields.

- [ ] **Step 1: Add a failing type check expectation**

Run: `pnpm exec tsc --noEmit`
Expected: FAIL after Task 1 because `PillarItem` and `createEmpty` still omit `icon` and `stack`.

- [ ] **Step 2: Update the editor**

Change `PillarItem` to `{ title, description, tag, icon, stack }`. Add local state for `icon` and `stack`. Add a select for `icon` with the three approved options and a text input for `stack` that accepts comma separated chips and stores `string[]`. Every `onUpdate` call must include all five fields. Change `createEmpty` to return `{ title: "", description: "", tag: "", icon: "Code2", stack: [] }`.

- [ ] **Step 3: Verify the type check**

Run: `pnpm exec tsc --noEmit`
Expected: no output.

- [ ] **Step 4: Commit**

`git add components/admin/settings/forms/AboutForm.tsx`
`git commit -m "fix: preserve pillar icon and stack in admin editor"`

---

### Task 3: Build the presentational card component

**Files:**
- Create: `components/about/AboutPillars.tsx`
- Modify: `scripts/test-about-pillars.ts`

**Interfaces:**
- Consumes: `AboutContent["pillars"]` from `src/lib/about-content.ts`.
- Produces: `AboutPillars({ pillars }: { pillars: AboutContent["pillars"] })`, a server component rendering three article cards.

- [ ] **Step 1: Extend the test for icon mapping**

In `scripts/test-about-pillars.ts`, add assertions that the exported `pillarIconMap` maps `Code2`, `BrainCircuit`, and `Compass` to defined React components and that an unknown name falls back to the neutral icon export. Also call `AboutPillars` directly with one pillar whose `stack` is empty and assert it does not throw.

- [ ] **Step 2: Run the test to verify it fails**

Run: `pnpm exec tsx scripts/test-about-pillars.ts`
Expected: FAIL because `pillarIconMap` does not exist.

- [ ] **Step 3: Implement the component**

In `components/about/AboutPillars.tsx`, import `Code2`, `BrainCircuit`, `Compass`, `Sparkles` from `lucide-react`. Export `pillarIconMap` as a `Record` of the three approved names to those components, plus a fallback export for unknown names. Render each pillar as an `article` with `border-2`, `bg-surface`, `shadow-[3px_3px_0_var(--foreground)]`, and `p-5`. The header row uses `justify-between` with a 40px bordered icon tile on the left and a colored mono tag on the right. Accent colors by index are `#f16b5e`, `#73b8ff`, `#00aa76`. Render `h3` title, body description, and a bottom row of chips from `pillar.stack`. Mark icons `aria-hidden`. Use `md:grid-cols-3` on the parent grid.

- [ ] **Step 4: Run the test to verify it passes**

Run: `pnpm exec tsx scripts/test-about-pillars.ts`
Expected: prints `about pillars tests passed`.

- [ ] **Step 5: Commit**

`git add components/about/AboutPillars.tsx scripts/test-about-pillars.ts`
`git commit -m "feat: add about pillar cards with field icons"`

---

### Task 4: Wire the card component and update database content

**Files:**
- Modify: `app/about/page.tsx:54`
- Temporary: create then delete `.update-pillars.ts`

**Interfaces:**
- Consumes: `AboutPillars` from Task 3 and `content.pillars` from `parseAboutContent`.
- Produces: section 03 renders the new cards.

- [ ] **Step 1: Replace the inline card markup**

In `app/about/page.tsx`, import `AboutPillars` from `../../components/about/AboutPillars`. Replace the `content.pillars.map(...)` article markup inside section 03 with `<AboutPillars pillars={content.pillars} />`. Keep the section wrapper, header, heading, and intro paragraph unchanged.

- [ ] **Step 2: Update the database record**

Create a temporary `.update-pillars.ts` that imports `basePrisma` and writes the parsed default `aboutPillars` value to the `aboutPillars` site setting. Run it with `pnpm exec tsx .update-pillars.ts` and confirm it prints the updated value. Delete the file afterwards.

- [ ] **Step 3: Verify the rendered page**

Run the dev server if needed, then request `/about` and confirm the HTML contains `Software Engineer`, `Artificial Intelligence`, `Exploration`, the three icon SVG class names, and the responsive class `md:grid-cols-3`. Confirm the page returns 200.

- [ ] **Step 4: Commit**

`git add app/about/page.tsx`
`git commit -m "feat: use redesigned pillar cards on about page"`

---

### Task 5: Full verification

**Files:** none.

- [ ] **Step 1: Run all checks**

Run in order:
`pnpm exec tsc --noEmit`
`pnpm run lint`
`pnpm test`
`pnpm run build`

Expected: TypeScript clean, lint 0 errors, all test suites pass including `test:pillars`, build succeeds.

- [ ] **Step 2: Report results**

Summarize changed files, verification results, and any remaining limitations.
