import { BrainCircuit, Code2, Compass, Sparkles, type LucideIcon } from "lucide-react";
import type { AboutContent } from "@/src/lib/about-content";
import type { PillarIconName } from "@/src/lib/pillar-item";

export const pillarIconMap: Record<PillarIconName, LucideIcon> = {
  Code2,
  BrainCircuit,
  Compass,
};

export function resolvePillarIcon(name: string): LucideIcon {
  return pillarIconMap[name as PillarIconName] ?? Sparkles;
}

const ACCENTS = ["#f16b5e", "#73b8ff", "#00aa76"];
const TAG_TEXT = ["#1b1b1b", "#004878", "#003522"];

export function AboutPillars({ pillars }: { pillars: AboutContent["pillars"] }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {pillars.map((pillar, index) => {
        const Icon = resolvePillarIcon(pillar.icon);
        const accent = ACCENTS[index % ACCENTS.length];
        const tagText = TAG_TEXT[index % TAG_TEXT.length];
        return (
          <article className="flex min-h-[300px] flex-col border-2 border-foreground bg-surface p-5 shadow-[3px_3px_0_var(--foreground)]" key={pillar.title}>
            <div className="mb-5 flex items-center justify-between gap-3 border-b-2 border-foreground pb-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-foreground bg-background shadow-[2px_2px_0_var(--foreground)]">
                <Icon size={22} aria-hidden="true" style={{ color: accent }} />
              </span>
              <span className="border border-foreground px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-[.06em]" style={{ backgroundColor: accent, color: tagText }}>
                {pillar.tag}
              </span>
            </div>
            <h3 className="text-2xl font-bold tracking-[-.03em]">{pillar.title}</h3>
            <p className="mt-2 text-sm leading-[1.6] text-muted">{pillar.description}</p>
            <div className="mt-auto border-t border-line pt-4">
              {pillar.stack.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {pillar.stack.map((item) => (
                    <span className="border border-line bg-background px-2 py-1 font-mono text-[10px] uppercase" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
