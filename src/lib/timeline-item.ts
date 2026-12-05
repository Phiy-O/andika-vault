export type TimelineItem = {
  title: string;
  description: string;
  year: string;
  category: string;
  deliverables: string[];
};

export function createEmptyTimelineItem(): TimelineItem {
  return { title: "", description: "", year: "", category: "", deliverables: [] };
}

export function buildTimelineItem(
  base: TimelineItem,
  patch: Partial<TimelineItem>
): TimelineItem {
  return { ...base, ...patch };
}

export function normalizeTimelineItem(raw: unknown): TimelineItem {
  const candidate = (raw ?? {}) as Partial<TimelineItem>;
  return {
    title: typeof candidate.title === "string" ? candidate.title : "",
    description:
      typeof candidate.description === "string" ? candidate.description : "",
    year: typeof candidate.year === "string" ? candidate.year : "",
    category: typeof candidate.category === "string" ? candidate.category : "",
    deliverables: Array.isArray(candidate.deliverables)
      ? candidate.deliverables.filter(
          (item): item is string => typeof item === "string"
        )
      : [],
  };
}

export function parseDeliverablesInput(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
