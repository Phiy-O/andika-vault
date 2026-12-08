"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { advanceSlide } from "./hero-slider-utils";

const INTERVAL_MS = 5000;

const IMAGES = [
  {
    src: "/images/andika-photo1.jpg",
    alt: "Andika in a gaming-themed portrait",
  },
  {
    src: "/images/andika-photo2.jpg",
    alt: "Andika in a tech-stack themed portrait",
  },
  {
    src: "/images/andika-photo3.jpg",
    alt: "Andika surrounded by coding-themed doodles",
  },
] as const;

const mono = "font-mono text-[10px] font-bold uppercase tracking-[.1em]";

export function HeroImageSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((current) => advanceSlide(current, IMAGES.length));
    }, INTERVAL_MS);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="border-2 border-[#1b1b1b] bg-[#fffdf7] p-3 shadow-[4px_4px_0_#1b1b1b]">
      <div className="relative aspect-[4/3] overflow-hidden border-2 border-[#1b1b1b] bg-[#faf6ee]">
        {IMAGES.map((image, index) => (
          <Image
            key={image.src}
            src={image.src}
            alt={image.alt}
            fill
            priority={index === 0}
            fetchPriority={index === 0 ? "high" : "low"}
            sizes="(max-width: 1024px) 90vw, 520px"
            aria-hidden={active !== index}
            data-active={active === index}
            className="hero-slide object-cover object-center"
          />
        ))}

        <div className="absolute bottom-2 left-2 z-10 flex gap-1">
          {IMAGES.map((image, index) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Show photo ${index + 1}: ${image.alt}`}
              aria-current={active === index}
              onClick={() => setActive(index)}
              className="flex h-6 w-6 items-center justify-center focus-visible:ring-2 focus-visible:ring-[#1b1b1b] focus-visible:ring-offset-1"
            >
              <span
                className={`h-2 w-2 border border-[#1b1b1b] ${
                  active === index ? "bg-[#f16b5e]" : "bg-[#fffdf7]"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className={`${mono} flex justify-between px-1 pt-2 text-[#58413f]`}>
        <span>{`FIG. 0${active + 1} // DEV WORKSPACE SPEC`}</span>
        <span className="bg-[#1b1b1b] px-1 text-[#faf6ee]">SPEC · 2026</span>
      </div>
    </div>
  );
}
