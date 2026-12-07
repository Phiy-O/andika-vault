"use client";

import { useRef, useState } from "react";
import { useSettings } from "@/components/admin/settings/hooks/useSettings";
import { uploadPdfFile } from "@/src/lib/upload-pdf";
import { getResumeHref, isResumeAvailable } from "@/src/lib/resume";
import { SectionCard } from "../ui/SectionCard";

export function ResumeCVForm() {
  const { settings, updateField } = useSettings();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasResume = isResumeAvailable(settings.resumeUrl);
  const resumeHref = getResumeHref(settings.resumeUrl);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      updateField("resumeUrl", await uploadPdfFile(file));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload gagal, coba lagi");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <SectionCard
      title="Resume / CV"
      description="Upload PDF resume. Perubahan berlaku setelah disimpan."
    >
      <div className="space-y-4">
        <input
          ref={inputRef}
          id="resumePdf"
          type="file"
          accept="application/pdf"
          aria-label="Upload resume PDF"
          className="sr-only"
          onChange={handleFileChange}
          disabled={isUploading}
        />
        {hasResume ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-foreground bg-background p-3">
            <a
              href={resumeHref ?? settings.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="break-all text-sm font-semibold underline underline-offset-2"
            >
              Current resume PDF ↗
            </a>
            <button
              type="button"
              onClick={() => {
                setError(null);
                updateField("resumeUrl", "");
              }}
              disabled={isUploading}
              className="border-2 border-foreground px-3 py-2 font-mono text-[10px] font-bold uppercase disabled:cursor-not-allowed disabled:opacity-50"
            >
              Remove
            </button>
          </div>
        ) : (
          <p className="border-2 border-dashed border-line bg-background p-4 text-sm text-muted">
            No resume PDF uploaded.
          </p>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="border-2 border-foreground bg-[#f16b5e] px-4 py-3 font-mono text-[10px] font-bold uppercase shadow-[3px_3px_0_var(--foreground)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? "Uploading..." : hasResume ? "Replace PDF" : "Upload PDF"}
        </button>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      </div>
    </SectionCard>
  );
}
