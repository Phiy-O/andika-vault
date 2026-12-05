# About Page Timeline Section Redesign

## Intent

The user wants section 05 of the about page to match the vertical editorial timeline in the Figma reference. Timeline entries must remain fully user editable in the admin dashboard. Each entry gains an experience year, a category, and key deliverables. When no timeline entries exist, the section shows a deliberately designed empty state instead of an empty list.

## Scope

- Section 05 of `app/about/page.tsx` only.
- Section header, heading, and other sections stay unchanged.
- The timeline data stays server driven through `aboutTimeline` in site settings.
- Update the default data, the database record, and the admin editor together.

## Reference

Figma file `eVdWAyOFeIxCtzhVQMxbA5`, node `313:2737`, section `05 // TIMELINE`, captured earlier in this session.
Reference structure: 2px vertical ink guide on the left, 16px square pins positioned on the guide, 40px vertical gap between entries. Each entry has a year badge and a colored category badge in a wrapping row, a 24px bold title, body copy, and a mono `KEY DELIVERABLES:` line. Accent colors cycle coral, blue, green, then cream.

## Approaches

1. Hardcode the Figma sample entries. Rejected because the user said the timeline must stay editable and changeable.
2. Keep the existing four entries and add year, category, and deliverables as editable fields. Chosen. This preserves the user's content while matching the reference structure.
3. Derive year and category from the title in the renderer. Rejected because it would guess data and remove admin control.

## Design

- Extend `aboutTimelineItem` with `year: string`, `category: string`, and `deliverables: string[]`. Keep `title` and `description` required.
- Extend `aboutTimelineSchema` in `src/lib/about-content.ts` with tolerant defaults so legacy JSON without the new fields still parses: `year` defaults to an empty string, `category` defaults to an empty string, and `deliverables` defaults to an empty array.
- Add a presentational `AboutTimeline` component that renders the reference structure using project design tokens. Accent colors by index are `#f16b5e`, `#73b8ff`, `#00aa76`, and `#faf6ee`. Category badges use the same accent. Pins are 16px squares with a 2px offset shadow.
- Keep the current four titles and descriptions. Add sensible default years, categories, and deliverables:
  - Learning the fundamentals, 2018 to 2020, Academic, deliverables: Foundations of algorithms, First systems experiments.
  - Building full-stack products, 2020 to 2022, Full-stack, deliverables: Production web apps, Persistent data layers.
  - Working with distributed systems, 2022 to 2024, Architecture, deliverables: Cloud pipelines, CI workflows.
  - Exploring AI and interactive ideas, 2024 to Present, AI Lab, deliverables: Applied AI prototypes, Interactive experiments.
- The admin Timeline editor gets inputs for year, category, and comma separated deliverables, and must preserve all fields on every save.
- Empty state: when `timeline` has no entries, render a bordered editorial card with the year badge text `NO TIMELINE YET`, a short mono label `STATUS // IN PROGRESS`, and the sentence `No industry experience yet, just me, my laptop, and cracking the whip on AI at 2 AM.` The comma follows the user's standing punctuation rule.
- If an individual entry has an empty year, category, or deliverables list, render the title and description without those decorations instead of empty badges.
- Icons are not needed for timeline entries. Pins are decorative and get `aria-hidden`.

## Constraints

- Do not change other about page sections.
- Do not replace the user's timeline titles or descriptions with Figma sample text.
- Keep content server driven and validated by Zod.
- Avoid new dependencies.
- Verify with TypeScript, lint, tests, and build.
- Never use the long dash character U+2014 in any new text.
