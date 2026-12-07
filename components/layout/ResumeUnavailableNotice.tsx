import { isResumeAvailable } from "@/src/lib/resume";

export function ResumeUnavailableNotice({ resumeUrl }: { resumeUrl?: string | null }) {
  if (isResumeAvailable(resumeUrl)) return null;

  return (
    <div
      role="status"
      className="fixed bottom-5 left-5 z-40 max-w-[min(18rem,calc(100vw-7rem))] border-2 border-foreground bg-[#fff3cd] px-4 py-3 font-mono text-[10px] font-bold uppercase leading-[1.5] text-foreground shadow-[4px_4px_0_var(--foreground)] sm:bottom-6 sm:left-6"
    >
      Sorry, resume hasn&apos;t been added yet. Check back later.
    </div>
  );
}
