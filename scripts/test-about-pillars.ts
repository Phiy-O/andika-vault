import assert from "node:assert/strict";
import { Sparkles } from "lucide-react";
import {
  SITE_SETTINGS_DEFAULTS,
  siteSettingsSchema,
} from "../src/lib/validations/site-settings";
import {
  buildPillarItem,
  createEmptyPillar,
  normalizePillarItem,
  type PillarItem,
} from "../src/lib/pillar-item";
import {
  AboutPillars,
  pillarIconMap,
  resolvePillarIcon,
} from "../components/about/AboutPillars";
import { parseAboutContent } from "../src/lib/about-content";

function main(): void {
  const parsed = siteSettingsSchema.parse(SITE_SETTINGS_DEFAULTS);
  const pillars = JSON.parse(parsed.aboutPillars) as PillarItem[];

  assert.equal(pillars.length, 3);
  assert.deepEqual(
    pillars.map((pillar) => [pillar.title, pillar.tag, pillar.icon, pillar.stack]),
    [
      ["Software Engineer", "DEV // SOFTWARE", "Code2", ["TypeScript", "Next.js", "PostgreSQL"]],
      ["Artificial Intelligence", "AI // APPLIED", "BrainCircuit", ["Python", "LLM APIs", "Evaluation"]],
      ["Exploration", "LAB // EXPLORE", "Compass", ["ESP32", "Prototyping", "Tooling"]],
    ]
  );

  const withoutIcon = JSON.stringify([
    { title: "x", description: "y", tag: "z", stack: ["a"] },
  ]);
  const withoutStack = JSON.stringify([
    { title: "x", description: "y", tag: "z", icon: "Code2" },
  ]);
  assert.equal(
    siteSettingsSchema.safeParse({
      ...SITE_SETTINGS_DEFAULTS,
      aboutPillars: withoutIcon,
    }).success,
    false,
    "pillar JSON without icon must be rejected"
  );
  assert.equal(
    siteSettingsSchema.safeParse({
      ...SITE_SETTINGS_DEFAULTS,
      aboutPillars: withoutStack,
    }).success,
    false,
    "pillar JSON without stack must be rejected"
  );

  assert.deepEqual(createEmptyPillar(), {
    title: "",
    description: "",
    tag: "",
    icon: "Code2",
    stack: [],
  });
  const base: PillarItem = {
    title: "a",
    description: "b",
    tag: "c",
    icon: "BrainCircuit",
    stack: ["x"],
  };
  assert.deepEqual(buildPillarItem(base, { title: "z" }), {
    ...base,
    title: "z",
  });

  assert.ok(pillarIconMap.Code2, "Code2 icon exists");
  assert.ok(pillarIconMap.BrainCircuit, "BrainCircuit icon exists");
  assert.ok(pillarIconMap.Compass, "Compass icon exists");
  assert.equal(resolvePillarIcon("Code2"), pillarIconMap.Code2);
  assert.equal(
    resolvePillarIcon("Unknown"),
    Sparkles,
    "unknown icon names fall back to Sparkles"
  );
  assert.ok(
    AboutPillars({ pillars: [{ ...pillars[0], stack: [] }] }),
    "a pillar with an empty stack still renders"
  );

  const legacySettings = {
    ...SITE_SETTINGS_DEFAULTS,
    aboutPillars: JSON.stringify([
      { title: "Old title", description: "Old body", tag: "OLD // TAG" },
    ]),
  };
  const legacyContent = parseAboutContent(legacySettings);
  assert.equal(
    legacyContent.pillars[0].icon,
    "Code2",
    "legacy pillar JSON gets a default icon"
  );
  assert.deepEqual(
    legacyContent.pillars[0].stack,
    [],
    "legacy pillar JSON gets an empty stack"
  );

  assert.deepEqual(
    normalizePillarItem({
      title: "Old title",
      description: "Old body",
      tag: "OLD // TAG",
    }),
    {
      title: "Old title",
      description: "Old body",
      tag: "OLD // TAG",
      icon: "Code2",
      stack: [],
    },
    "legacy pillar item is normalized for the admin editor"
  );

  const unknownIconSettings = {
    ...SITE_SETTINGS_DEFAULTS,
    aboutPillars: JSON.stringify([
      {
        title: "Unknown icon",
        description: "d",
        tag: "t",
        icon: "Bogus",
        stack: ["x"],
      },
    ]),
  };
  assert.equal(
    parseAboutContent(unknownIconSettings).pillars[0].icon,
    "Code2",
    "unknown icon names fall back to the default at render time"
  );

  console.log("about pillars tests passed");
}

main();
