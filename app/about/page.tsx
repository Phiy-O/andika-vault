import Image from "next/image";
import Link from "next/link";
import { Quote } from "lucide-react";
import { PublicShell } from "../../components/layout/PublicShell";
import { AboutSkills } from "../../components/about/AboutSkills";
import { AboutPillars } from "../../components/about/AboutPillars";
import { AboutTimeline } from "../../components/about/AboutTimeline";
import { skillService } from "@/src/services";
import { getSiteSettings } from "@/src/actions/site-setting";
import { parseAboutContent } from "@/src/lib/about-content";
import { resolveAboutIntroHtml } from "@/src/lib/about-intro";
import { SITE_SETTINGS_DEFAULTS } from "@/src/lib/validations/site-settings";
import { isResumeAvailable } from "@/src/lib/resume";

export const revalidate = 3600;

export const metadata = {
  title: "About | Andika",
  description: "Learn about Andika's approach to building useful digital products.",
};

const mono = "font-mono text-[10px] font-bold uppercase tracking-[.1em]";

function SectionHeader({ index, label, note, color = "#f16b5e" }: { index: string; label: string; note: string; color?: string }) {
  return <div className="mb-6 flex items-center justify-between border-b-2 border-foreground pb-3 max-md:items-start max-md:gap-4"><div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[.08em]"><span className="h-3 w-3 border-2 border-foreground" style={{ backgroundColor: color }} />{`${index} // ${label}`}</div><span className="font-mono text-[9px] uppercase tracking-[.1em] text-muted max-md:text-right">[ {note} ]</span></div>;
}

export default async function AboutPage() {
  const [skills, settings] = await Promise.all([skillService.getVisible(), getSiteSettings()]);
  const settingsData = settings.data ?? SITE_SETTINGS_DEFAULTS;
  const content = parseAboutContent(settingsData);
  const resumeUrl = isResumeAvailable(settingsData.resumeUrl)
    ? settingsData.resumeUrl
    : null;

  return (
    <PublicShell>
      <main className="bg-background px-[5.5vw] pb-20 pt-16 text-foreground">
        <div className="about-entrance mx-auto w-full space-y-16">
          <section>
            <div className="mb-6 flex flex-wrap items-center gap-1.5">
              <span className={`${mono} bg-[#1b1b1b] px-2.5 py-1 text-[#faf6ee]`}>01 // BEHIND THE CODE</span>
              <span className={`${mono} border-2 border-[#1b1b1b] bg-[#fffdf7] px-2.5 py-0.5 shadow-[2px_2px_0_#1b1b1b]`}>PROFILE VERIFIED // DISCIPLINE: DEV ARCHITECT</span>
            </div>
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <h1 className="max-w-3xl text-[clamp(42px,5vw,68px)] font-medium font-display leading-[.94] tracking-[-.06em]">IDEAS WORTH<br />THINKING ABOUT.</h1>
                <p className="max-w-2xl text-lg font-semibold leading-[1.3] text-[#a9362e]">Curious about how things work. Even more curious about how to make them better.</p>
                <div className="max-w-2xl text-base leading-[1.65] [&>p]:mb-3 [&>p:last-child]:mb-0" dangerouslySetInnerHTML={{ __html: resolveAboutIntroHtml(content.aboutIntro) }} />
                <div className="border-2 border-foreground bg-surface p-5 shadow-[3px_3px_0_var(--foreground)]">
                  <div className="mb-4 flex justify-between border-b border-line pb-2 font-mono text-[10px] uppercase tracking-[.08em]"><span>SPEC SHEET // ANDIKA.V2</span><span className="bg-[#00aa76] px-2 py-1 text-[#003522]">AVAILABLE FOR GOOD WORK</span></div>
                  <div className="grid gap-4 sm:grid-cols-3 font-mono text-[10px] uppercase tracking-[.06em]"><div><span className="text-muted">Primary role</span><strong className="mt-1 block font-sans text-sm normal-case tracking-normal">{content.aboutRole}</strong></div><div><span className="text-muted">Location</span><strong className="mt-1 block font-sans text-sm normal-case tracking-normal">{content.aboutLocation}</strong></div><div><span className="text-muted">Current focus</span><strong className="mt-1 block font-sans text-sm normal-case tracking-normal text-[#a9362e]">{content.aboutFocus}</strong></div></div>
                </div>
              </div>
              <div className="flex h-full flex-col border-2 border-foreground bg-surface p-3 shadow-[4px_4px_0_var(--foreground)] lg:col-span-5">
                <div className="mb-2 flex shrink-0 items-center justify-between border-b-2 border-foreground pb-2 font-mono text-[9px] uppercase"><span className="flex gap-1.5"><i className="h-3 w-3 rounded-full border border-foreground bg-[#f16b5e]" /><i className="h-3 w-3 rounded-full border border-foreground bg-[#73b8ff]" /><i className="h-3 w-3 rounded-full border border-foreground bg-[#00aa76]" /></span><span>FIG. 01 // DEVELOPER PROFILE</span></div>
                <div className="about-photo relative min-h-[300px] flex-1 overflow-hidden border-2 border-foreground bg-surface"><Image src="/images/andika-photo2.jpg" alt="Andika in a tech-stack themed portrait" fill className="object-cover" sizes="(max-width: 1024px) 90vw, 420px" priority /><div className="absolute bottom-2 left-2 right-2 z-10 flex flex-wrap justify-between gap-2 font-mono text-[9px] uppercase"><span className="border-2 border-foreground bg-background px-2 py-1">● {content.aboutRole}</span><span className="border-2 border-foreground bg-background px-2 py-1 text-[#a9362e]">{content.aboutLocation}</span></div></div>
                <div className="mt-2 shrink-0 border-2 border-foreground bg-background p-3 font-mono text-[10px] leading-[1.7] uppercase"><p><b className="text-[#58413f]">Discipline:</b> {content.aboutDiscipline}</p><p><b className="text-[#58413f]">Philosophy:</b> {content.aboutPhilosophy}</p><p><b className="text-[#58413f]">Core runtime:</b> {content.aboutRuntime}</p></div>
              </div>
            </div>
          </section>

          <section className="border-t-2 border-foreground pt-7"><SectionHeader index="02" label="The journey" note="Narrative log // chronology" color="#73b8ff" /><div className="grid gap-8 lg:grid-cols-12"><div className="space-y-5 lg:col-span-8"><h2 className="text-4xl font-bold tracking-[-.04em]">How it started.</h2>{content.journey.slice(0, 2).map((item) => <p className="leading-[1.7]" key={item.title}>{item.body}</p>)}</div><div className="space-y-4 lg:col-span-4"><div className="border-2 border-foreground bg-surface p-4 font-mono text-xs leading-[1.8] shadow-[3px_3px_0_var(--foreground)]"><div className="mb-3 flex items-center justify-between border-b border-line pb-2 font-bold uppercase"><span>Dispatch // origin notes</span><span className="text-[#a9362e]">REV.04</span></div><div className="border border-line bg-background p-3 leading-[18px]"><p className="text-[#58413f]">{"// System entrypoint"}</p><p>int main(void) &#123;</p><p className="pl-4 text-[#006c49]">printf(&quot;Init: Curiosity\n&quot;);</p><p className="pl-4">return ARCH_RESILIENT;</p><p>&#125;</p></div><p className="mt-4 text-[#58413f]">First compiled lines in small projects, then a steady move into interfaces, APIs, and reliable systems built to stay understandable.</p><div className="mt-4 flex justify-between gap-2 border-t border-line pt-2"><span className="font-bold">Canonical state:</span><span className="text-[#006c49]">STABLE 0xDEADBEEF</span></div></div><div className="flex items-start gap-2 border-2 border-foreground bg-background p-3"><Quote className="mt-0.5 shrink-0 text-[#a9362e]" size={18} aria-hidden="true" /><p className="font-mono text-[11px] italic leading-[1.6] text-muted">{content.aboutQuote}</p></div></div></div></section>

          <section className="border-t-2 border-foreground pt-7"><SectionHeader index="03" label="Engineering focus" note="Three core pillars of operation" color="#00aa76" /><h2 className="mb-2 text-4xl font-bold tracking-[-.04em]">The kind of work I enjoy.</h2><p className="mb-7 max-w-2xl text-muted">A disciplined intersection between tactile graphical user interfaces, deterministic backend topologies, and low-level hardware experimentation.</p><AboutPillars pillars={content.pillars} /></section>

          <section className="border-t-2 border-foreground pt-7"><SectionHeader index="04" label="Tools I work with" note="Current stack // selected instruments" /><h2 className="mb-7 text-4xl font-bold tracking-[-.04em]">Tools I work with.</h2><div className="border-2 border-foreground bg-surface p-5"><AboutSkills skills={skills} /></div></section>

          <section className="border-t-2 border-foreground pt-7"><SectionHeader index="05" label="A journey in progress" note="Milestones // continuous evolution" color="#73b8ff" /><h2 className="mb-7 text-4xl font-bold tracking-[-.04em]">A journey in progress.</h2><AboutTimeline timeline={content.timeline} /></section>

          <section className="border-2 border-foreground bg-[#f16b5e] p-6 shadow-[4px_4px_0_var(--foreground)] md:flex md:items-center md:justify-between"><div><p className="font-mono text-[10px] uppercase">Ready to build // collaborate</p><h2 className="mt-2 text-3xl font-bold tracking-[-.04em]">Know me a little better.</h2></div>{resumeUrl ? <Link href={resumeUrl} target="_blank" className="secondary-cta mt-5 inline-block border-2 border-foreground bg-background px-4 py-3 font-mono text-[10px] font-bold uppercase shadow-[3px_3px_0_var(--foreground)] md:mt-0">View resume ↗</Link> : <span className="mt-5 inline-block border-2 border-foreground bg-background/60 px-4 py-3 font-mono text-[10px] font-bold uppercase md:mt-0">Resume unavailable</span>}</section>
        </div>
      </main>
    </PublicShell>
  );
}
