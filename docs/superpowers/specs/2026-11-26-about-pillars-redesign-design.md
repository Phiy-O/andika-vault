# About Page Engineering Focus Cards Redesign

## Intent

The user wants the three cards in section 03 of the about page to match the Figma reference card structure, while replacing the content with the fields they focus on: software engineering and development, artificial intelligence, and exploration. Each field needs a representative icon.

## Scope

- Section 03 of `app/about/page.tsx` only.
- The section header, page heading, and other sections stay unchanged.
- The cards remain driven by `aboutPillars` in site settings so the admin dashboard can still edit them.
- Update both the database record and `SITE_SETTINGS_DEFAULTS` so new installs and existing data agree.

## Reference

Figma file `eVdWAyOFeIxCtzhVQMxbA5`, node `313:2737`, section `03 // ENGINEERING FOCUS`.
Card structure from the reference: 40px bordered icon tile at the left of a bordered header row, colored mono tag at the right, bold title, short body copy, and a bottom row of small mono tech chips.

## Approaches

1. Reuse the Figma card SVGs with the old field titles. Rejected because the icons represent web applications, backend systems, and hardware rather than the requested fields.
2. Keep the Figma card structure but use `lucide-react` icons that match the requested fields. Chosen. The project already depends on `lucide-react`, and the existing about page already imports `Quote` from it.
3. Hardcode the new fields in the page component. Rejected because it would remove admin editability.

## Design

- Card 1: title `Software Engineer`, tag `DEV // SOFTWARE`, accent coral, icon `Code2`, chips `TypeScript`, `Next.js`, `PostgreSQL`.
- Card 2: title `Artificial Intelligence`, tag `AI // APPLIED`, accent blue, icon `BrainCircuit`, chips `Python`, `LLM APIs`, `Evaluation`.
- Card 3: title `Exploration`, tag `LAB // EXPLORE`, accent green, icon `Compass`, chips `ESP32`, `Prototyping`, `Tooling`.
- Extend the pillar schema with an `icon` key whose value is a supported `lucide-react` icon name, and a `stack` array for chips. Keep `title`, `description`, and `tag` required.
- Descriptions should be short, accurate, and consistent with the owner's actual work.
- Use existing design tokens for borders, surfaces, and text. Accent colors follow the reference: `#f16b5e`, `#73b8ff`, `#00aa76`.
- Preserve responsive behavior with a single column on small screens and three columns on medium and larger screens.
- Icons are decorative, so they get `aria-hidden`. Titles remain the card headings.

## Constraints

- Do not change other sections of the about page.
- Keep content server driven and sanitized by the existing schema.
- Avoid new dependencies.
- Verify with the project's TypeScript, lint, and test commands.
