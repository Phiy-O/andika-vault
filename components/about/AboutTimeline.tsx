import type { AboutContent } from "@/src/lib/about-content";

const ACCENTS = ["#f16b5e", "#73b8ff", "#00aa76", "#faf6ee"];
const TAG_TEXT = ["#1b1b1b", "#004878", "#003522", "#1b1b1b"];

export const TIMELINE_EMPTY_MESSAGE =
  "No industry experience yet, just me, my laptop, and cracking the whip on AI at 2 AM.";

export function resolveTimelineAccent(index: number): string {
  return ACCENTS[index % ACCENTS.length];
}

export function AboutTimeline({ timeline }: { timeline: AboutContent["timeline"] }) {
  if (timeline.length === 0) {
    return (
      <article className="border-2 border-foreground bg-surface p-6 shadow-[4px_4px_0_var(--foreground)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 border-foreground pb-3">
          <span className="border-2 border-foreground bg-[#f16b5e] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[.08em]">
            NO TIMELINE YET
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[.1em] text-muted">
            STATUS // IN PROGRESS
          </span>
        </div>
        <p className="max-w-2xl text-lg font-semibold leading-[1.5]">
          {TIMELINE_EMPTY_MESSAGE}
        </p>
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[.08em] text-muted">
          Add chapters from the admin timeline editor
        </p>
      </article>
    );
  }

  return (
    <ol className="relative space-y-10 py-2 pl-10">
      <span className="absolute bottom-2 left-3 top-2 w-0.5 bg-foreground" aria-hidden="true" />
      {timeline.map((item, index) => {
        const accent = resolveTimelineAccent(index);
        return (
          <li className="relative" key={`${item.title}-${index}`}>
            <span
              className="absolute -left-10 top-1.5 h-4 w-4 border-2 border-foreground shadow-[2px_2px_0_var(--foreground)]"
              style={{ backgroundColor: accent }}
              aria-hidden="true"
            />
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {item.year ? (
                <span className="border-2 border-foreground bg-background px-2.5 py-1 font-mono text-[11px] font-bold">
                  {item.year}
                </span>
              ) : null}
              {item.category ? (
                <span
                  className="border border-foreground px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[.06em]"
                  style={{ backgroundColor: accent, color: TAG_TEXT[index % TAG_TEXT.length] }}
                >
                  {item.category}
                </span>
              ) : null}
            </div>
            <h3 className="text-2xl font-bold tracking-[-.03em]">{item.title}</h3>
            <p className="mt-2 max-w-3xl text-sm leading-[1.7] text-muted">{item.description}</p>
            {item.deliverables.length > 0 ? (
              <p className="mt-4 font-mono text-[10px] uppercase leading-[1.6] tracking-[.06em] text-muted">
                <span className="font-bold text-foreground">KEY DELIVERABLES:</span>{" "}
                {item.deliverables.join(", ")}
              </p>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
