"use client";

import { useEffect, useState } from "react";
import { getResumeHref } from "@/src/lib/resume";

const noticeClasses =
  "fixed bottom-5 left-5 z-40 flex max-w-[min(20rem,calc(100vw-7rem))] items-start gap-3 border-2 border-foreground bg-[#fff3cd] px-4 py-3 font-mono text-[10px] font-bold uppercase leading-[1.5] text-foreground shadow-[4px_4px_0_var(--foreground)] sm:bottom-6 sm:left-6";

export function ResumeCta({
  resumeUrl,
  className,
}: {
  resumeUrl?: string | null;
  className: string;
}) {
  const [showNotice, setShowNotice] = useState(false);
  const href = getResumeHref(resumeUrl);

  useEffect(() => {
    if (!showNotice) return;
    const timer = setTimeout(() => setShowNotice(false), 5000);
    return () => clearTimeout(timer);
  }, [showNotice]);

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        View resume ↗
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowNotice(true)}
        className={className}
        aria-describedby={showNotice ? "resume-unavailable-notice" : undefined}
      >
        View resume ↗
      </button>
      {showNotice && (
        <div id="resume-unavailable-notice" role="status" className={noticeClasses}>
          <p>Sorry, resume hasn&apos;t been added yet. Check back later.</p>
          <button
            type="button"
            onClick={() => setShowNotice(false)}
            aria-label="Dismiss resume notice"
            className="shrink-0 border border-foreground px-2 py-1 leading-none"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}
