export type PillarIconName = "Code2" | "BrainCircuit" | "Compass";

export type PillarItem = {
  title: string;
  description: string;
  tag: string;
  icon: PillarIconName;
  stack: string[];
};

export const PILLAR_ICON_NAMES: PillarIconName[] = [
  "Code2",
  "BrainCircuit",
  "Compass",
];

export function createEmptyPillar(): PillarItem {
  return { title: "", description: "", tag: "", icon: "Code2", stack: [] };
}

export function buildPillarItem(
  base: PillarItem,
  patch: Partial<PillarItem>
): PillarItem {
  return { ...base, ...patch };
}

export function normalizePillarItem(raw: unknown): PillarItem {
  const candidate = (raw ?? {}) as Partial<PillarItem>;
  const icon = candidate.icon;
  return {
    title: typeof candidate.title === "string" ? candidate.title : "",
    description:
      typeof candidate.description === "string" ? candidate.description : "",
    tag: typeof candidate.tag === "string" ? candidate.tag : "",
    icon: PILLAR_ICON_NAMES.includes(icon as PillarIconName)
      ? (icon as PillarIconName)
      : "Code2",
    stack: Array.isArray(candidate.stack)
      ? candidate.stack.filter((item): item is string => typeof item === "string")
      : [],
  };
}

export function parseStackInput(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
