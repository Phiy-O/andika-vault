"use client";

import {
  BadgeCheck,
  Calendar,
  ExternalLink,
  Flag,
  GitBranch,
  Maximize2,
  Trophy,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Certificate } from "@prisma/client";
import {
  DEFAULT_ACHIEVEMENT_THUMBNAIL,
  resolveThumbnail,
} from "@/src/lib/default-thumbnails";
import { optimizeCloudinaryUrl } from "@/src/lib/cloudinary-url";

const dateFormatter = new Intl.DateTimeFormat("en", {
  month: "long",
  day: "2-digit",
  year: "numeric",
});

const categoryMeta = {
  CERTIFICATION: {
    label: "Certification",
    Icon: BadgeCheck,
    className: "border-[#006c49] bg-[#e6f4ee] text-[#006c49]",
  },
  AWARD: {
    label: "Award",
    Icon: Trophy,
    className: "border-[#a9362e] bg-[#fdeceb] text-[#a9362e]",
  },
  COMPETITION: {
    label: "Competition",
    Icon: Flag,
    className: "border-[#8b5e00] bg-[#fbf3df] text-[#8b5e00]",
  },
  COMMUNITY_OPENSOURCE: {
    label: "Community & Open Source",
    Icon: GitBranch,
    className: "border-[#1b5e9e] bg-[#e8f0fb] text-[#1b5e9e]",
  },
} as const;

type CertificateModalProps = {
  cert: Certificate;
  onClose: () => void;
};

export function CertificateModal({ cert, onClose }: CertificateModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const image = resolveThumbnail(cert.image, DEFAULT_ACHIEVEMENT_THUMBNAIL);
  const previewImage = optimizeCloudinaryUrl(image, 1200);
  const hasCustomImage = image !== DEFAULT_ACHIEVEMENT_THUMBNAIL;
  const category = categoryMeta[cert.category];
  const CategoryIcon = category.Icon;
  const hasCredential = Boolean(cert.credentialUrl && cert.credentialUrl !== "#");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  function handleBackdropClick(e: React.MouseEvent) {
    if (e.target === dialogRef.current) onClose();
  }

  const preview = (
    <img
      src={previewImage}
      alt={
        hasCustomImage
          ? `Certificate: ${cert.title}`
          : `Default certificate image for ${cert.title}`
      }
      loading="lazy"
      decoding="async"
      className="max-h-[calc(60vh-1.5rem)] max-w-full object-contain"
    />
  );

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-label={`Achievement: ${cert.title}`}
      className="fixed inset-0 z-50 m-auto w-full max-w-[640px] border-0 bg-transparent p-4 backdrop:bg-black/60 open:flex open:items-center open:justify-center"
    >
      <div className="relative max-h-[90vh] w-full overflow-y-auto border-2 border-foreground bg-surface shadow-[4px_4px_0_var(--foreground)]">
        <div className="relative border-b-2 border-foreground bg-[#faf6ee]">
          <div className="flex max-h-[60vh] min-h-[200px] items-center justify-center p-3">
            {hasCustomImage ? (
              <a
                href={image}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open full-size certificate for ${cert.title}`}
                className="group relative flex max-h-[calc(60vh-1.5rem)] items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {preview}
                <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 border-2 border-foreground bg-surface px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-wide shadow-[2px_2px_0_var(--foreground)]">
                  <Maximize2 size={12} aria-hidden="true" />
                  Expand
                </span>
              </a>
            ) : (
              preview
            )}
          </div>
          <button
            onClick={onClose}
            className="absolute right-3 top-3 border-2 border-foreground bg-surface p-2 font-bold shadow-[3px_3px_0_var(--foreground)] transition-transform hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[4px_4px_0_var(--foreground)]"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-5 px-6 pb-6 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 border-2 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wide ${category.className}`}
            >
              <CategoryIcon size={12} aria-hidden="true" />
              {category.label}
            </span>
            <span className="inline-flex items-center gap-2 border-2 border-foreground bg-foreground px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wide text-background">
              {cert.issuer}
            </span>
            <span className="inline-flex items-center gap-2 border-2 border-foreground bg-surface px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wide">
              <Calendar size={12} aria-hidden="true" />
              {dateFormatter.format(new Date(cert.issueDate))}
            </span>
          </div>

          <h3
            className="font-serif"
            style={{
              fontSize: "clamp(26px, 4vw, 34px)",
              lineHeight: 1.15,
              letterSpacing: "-0.6px",
              marginBottom: 0,
              fontWeight: 700,
            }}
          >
            {cert.title}
          </h3>

          <p className="border-l-4 border-foreground bg-surface/60 py-2 pl-4 text-base leading-[1.7] text-foreground">
            {cert.description}
          </p>

          <dl className="grid gap-3 border-t-2 border-foreground pt-4 font-mono text-[10px] uppercase tracking-wide sm:grid-cols-3">
            <div>
              <dt className="text-muted">Category</dt>
              <dd className="mt-1 font-bold text-foreground">{category.label}</dd>
            </div>
            <div>
              <dt className="text-muted">Issued</dt>
              <dd className="mt-1 font-bold text-foreground">
                {dateFormatter.format(new Date(cert.issueDate))}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Credential</dt>
              <dd className="mt-1 font-bold text-foreground">
                {hasCredential ? "Linked" : "Not linked"}
              </dd>
            </div>
          </dl>

          {hasCredential && (
            <Link
              href={cert.credentialUrl ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-2 border-2 border-foreground bg-[#f16b5e] px-5 py-3 font-bold text-foreground shadow-[4px_4px_0_var(--line)] transition-transform hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_var(--line)]"
            >
              <ExternalLink size={16} />
              View credential
            </Link>
          )}
        </div>
      </div>
    </dialog>
  );
}
