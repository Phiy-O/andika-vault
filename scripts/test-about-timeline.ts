import assert from "node:assert/strict";
import {
  SITE_SETTINGS_DEFAULTS,
  siteSettingsSchema,
} from "../src/lib/validations/site-settings";
import { parseAboutContent } from "../src/lib/about-content";
import { normalizeTimelineItem } from "../src/lib/timeline-item";
import {
  AboutTimeline,
  resolveTimelineAccent,
  TIMELINE_EMPTY_MESSAGE,
} from "../components/about/AboutTimeline";

type TimelineItem = {
  title: string;
  description: string;
  year: string;
  category: string;
  deliverables: string[];
};

function main(): void {
  const parsed = siteSettingsSchema.parse(SITE_SETTINGS_DEFAULTS);
  const timeline = JSON.parse(parsed.aboutTimeline) as TimelineItem[];

  assert.equal(timeline.length, 4);
  assert.deepEqual(
    timeline.map((item) => [item.title, item.year, item.category, item.deliverables]),
    [
      ["Learning the fundamentals", "2018 to 2020", "Academic", ["Foundations of algorithms", "First systems experiments"]],
      ["Building full-stack products", "2020 to 2022", "Full-stack", ["Production web apps", "Persistent data layers"]],
      ["Working with distributed systems", "2022 to 2024", "Architecture", ["Cloud pipelines", "CI workflows"]],
      ["Exploring AI & interactive ideas", "2024 to Present", "AI Lab", ["Applied AI prototypes", "Interactive experiments"]],
    ]
  );
  assert.deepEqual(
    timeline.map((item) => item.description),
    [
      "Started with algorithms, networking, and the habit of asking how systems really work.",
      "Moved from isolated experiments to applications with real interfaces, APIs, and persistent data.",
      "Added cloud platforms, CI workflows, and databases so ideas survive beyond a local machine.",
      "Now splitting time between applied intelligence, data visualization, and interactive engines.",
    ],
    "existing timeline descriptions stay unchanged"
  );

  const base = {
    title: "x",
    description: "y",
    year: "z",
    category: "c",
    deliverables: ["d"],
  };
  for (const field of ["year", "category", "deliverables"] as const) {
    const without = { ...base };
    delete (without as Record<string, unknown>)[field];
    assert.equal(
      siteSettingsSchema.safeParse({
        ...SITE_SETTINGS_DEFAULTS,
        aboutTimeline: JSON.stringify([without]),
      }).success,
      false,
      `timeline JSON without ${field} must be rejected`
    );
  }

  const emptyFields = { ...base, year: "", category: "", deliverables: [] };
  assert.equal(
    siteSettingsSchema.safeParse({
      ...SITE_SETTINGS_DEFAULTS,
      aboutTimeline: JSON.stringify([emptyFields]),
    }).success,
    true,
    "timeline entries with empty year, category, or deliverables must be saveable"
  );

  const legacySettings = {
    ...SITE_SETTINGS_DEFAULTS,
    aboutTimeline: JSON.stringify([
      { title: "Legacy entry", description: "Legacy body" },
    ]),
  };
  const legacyParsed = parseAboutContent(legacySettings).timeline[0];
  assert.equal(legacyParsed.year, "");
  assert.equal(legacyParsed.category, "");
  assert.deepEqual(legacyParsed.deliverables, []);

  assert.deepEqual(
    normalizeTimelineItem({ title: "Legacy entry", description: "Legacy body" }),
    { title: "Legacy entry", description: "Legacy body", year: "", category: "", deliverables: [] }
  );

  assert.equal(
    TIMELINE_EMPTY_MESSAGE,
    "No industry experience yet, just me, my laptop, and cracking the whip on AI at 2 AM."
  );
  assert.equal(resolveTimelineAccent(0), "#f16b5e");
  assert.equal(resolveTimelineAccent(1), "#73b8ff");
  assert.equal(resolveTimelineAccent(2), "#00aa76");
  assert.equal(resolveTimelineAccent(3), "#faf6ee");
  assert.ok(AboutTimeline({ timeline: [] }), "empty timeline renders an empty state");
  assert.ok(
    AboutTimeline({
      timeline: [{ title: "Only title", description: "Only body", year: "", category: "", deliverables: [] }],
    }),
    "an entry with missing optional fields still renders"
  );

  console.log("about timeline tests passed");
}

main();
