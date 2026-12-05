import Link from "next/link";
import { HeroImageSlider } from "./HeroImageSlider";
import { ArrowUpRight, Download } from "lucide-react";

const mono = "font-mono text-[10px] font-bold uppercase tracking-[.1em]";
const ctaBase = `${mono} inline-flex items-center gap-2 border-2 border-[#1b1b1b] px-5 py-3 transition-all duration-200 hover:brightness-[1.05] hover:shadow-[0_0_16px_rgba(255,255,255,.25)] hover:text-[#ebebeb] hover:-translate-y-0.5`;

export function HomeHero({ resumeUrl }: { resumeUrl?: string | null }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="mx-auto grid w-full gap-10 border-b-2 border-[#1b1b1b] px-[5.5vw] pb-12 pt-24 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-8 lg:pb-16 lg:pt-32">
      <div className="hero-entrance">
        <div className="mb-5 flex flex-wrap gap-2">
          <span className={`${mono} bg-[#1b1b1b] px-2 py-1 text-[#faf6ee]`}>00 // SOFTWARE ENGINEER</span>
          <span className={`${mono} border border-[#1b1b1b] bg-[#fffdf7] px-2 py-1`}>
            <span className="status-blink mr-1.5 inline-block h-1.5 w-1.5 bg-[#f16b5e]" aria-hidden="true" />
            AVAILABLE FOR GOOD WORK
          </span>
        </div>
        <h1 id="hero-title" className="max-w-[680px] font-display text-5xl font-black uppercase leading-[.9] tracking-[-.06em] sm:text-7xl">
          I BELIEVE IN IDEAS<br />WORTH <span className="hero-headline-mark inline-block border-2 border-[#1b1b1b] bg-[#f16b5e] px-2 py-1 shadow-[4px_4px_0_#1b1b1b]">THINKING ABOUT.</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-[#58413f] sm:text-lg">I&apos;m a software developer who enjoys turning ideas into useful applications, reliable systems, and practical technical experiments.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link className={`${ctaBase} bg-[#f16b5e] shadow-[4px_4px_0_#1b1b1b]`} href="#projects">EXPLORE MY WORK <ArrowUpRight size={14} /></Link>
          <Link className={`${ctaBase} bg-[#fffdf7] shadow-[3px_3px_0_#1b1b1b]`} href="/about">MORE ABOUT ME <ArrowUpRight size={14} /></Link>
          {resumeUrl && <a className={`${mono} secondary-cta inline-flex items-center gap-2 border-2 border-[#1b1b1b] bg-[#fffdf7] px-4 py-3`} href={resumeUrl} download>CV <Download size={14} /></a>}
        </div>
        <div className="mt-8 border-t-2 border-[#1b1b1b]/20 pt-3">
          <span className={`${mono} text-[#58413f]`}><b className="mr-2 text-[#f16b5e]">#</b>SOFTWARE DEVELOPMENT / ARTIFICIAL INTELLIGENCE / ENGINEERING</span>
        </div>
      </div>
      <HeroImageSlider />
    </section>
  );
}
