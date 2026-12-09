"use client";

import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Check,
  Flag,
  GitBranch,
  Plus,
  Search,
  ShieldCheck,
  Trophy,
  User,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CertificateModal } from "../certificates/CertificateModal";
import type { Certificate } from "@prisma/client";
import type { CertificateListItem } from "@/src/types";

const ITEMS_PER_PAGE = 6;
const dateFormatter = new Intl.DateTimeFormat("en", { month: "short", year: "numeric" });
const mono = "font-mono text-[10px] font-bold uppercase tracking-[.1em]";
const border = "border-2 border-[#1b1b1b]";

const categoryMeta = {
  CERTIFICATION: { label: "CERTIFICATIONS", Icon: BadgeCheck, text: "text-[#006c49]" },
  AWARD: { label: "AWARDS", Icon: Trophy, text: "text-[#a9362e]" },
  COMPETITION: { label: "COMPETITIONS", Icon: Flag, text: "text-[#8b5e00]" },
  COMMUNITY_OPENSOURCE: { label: "COMMUNITY & OPEN SOURCE", Icon: GitBranch, text: "text-[#1b5e9e]" },
} as const;

const badgeLabel = {
  CERTIFICATION: "VERIFIED",
  AWARD: "HONORED",
  COMPETITION: "RANKED",
  COMMUNITY_OPENSOURCE: "OPEN SOURCE",
} as const;

const specimenLabel = {
  CERTIFICATION: "ISSUER ATTESTED",
  AWARD: "JUDGES' SELECTION",
  COMPETITION: "RANKED RESULT",
  COMMUNITY_OPENSOURCE: "PUBLIC COMMITS",
} as const;

const recordLabel = {
  CERTIFICATION: "CREDENTIAL CERTIFICATE",
  AWARD: "AWARD CREDENTIAL",
  COMPETITION: "COMPETITION CREDENTIAL",
  COMMUNITY_OPENSOURCE: "OPEN SOURCE CREDENTIAL",
} as const;

const codePrefix = {
  CERTIFICATION: "CERT",
  AWARD: "AWARD",
  COMPETITION: "COMP",
  COMMUNITY_OPENSOURCE: "COMM",
} as const;

const actionLabel = {
  CERTIFICATION: "VIEW CERTIFICATE",
  AWARD: "VIEW EVIDENCE RECORD",
  COMPETITION: "VIEW PROJECT CASE STUDY",
  COMMUNITY_OPENSOURCE: "VIEW REPOSITORY",
} as const;

const categoryKeys = Object.keys(categoryMeta) as (keyof typeof categoryMeta)[];
const filterOptions: Array<keyof typeof categoryMeta | "ALL"> = ["ALL", ...categoryKeys];

function yearOf(date: Date) {
  return new Date(date).getFullYear();
}

function recordCode(
  category: keyof typeof codePrefix,
  issueDate: Date | string,
) {
  const date = new Date(issueDate);
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${codePrefix[category]}-${day}${month}${date.getUTCFullYear()}`;
}

function hashOf(id: string) {
  return `0x${id.slice(0, 8).toUpperCase()}...${id.slice(-4).toUpperCase()}`;
}

function groupLabel(index: number, total: number) {
  if (total <= 1) return "RECENT MILESTONES";
  if (index === 0) return "RECENT MILESTONES";
  if (index === total - 1) return "FOUNDATIONS";
  return "PREVIOUS MILESTONES";
}

export function AchievementsContent({ certificates }: { certificates: CertificateListItem[] }) {
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [category, setCategory] = useState<keyof typeof categoryMeta | "ALL">("ALL");
  const [modalCert, setModalCert] = useState<CertificateListItem | null>(null);

  const items = useMemo(
    () => certificates.filter((cert) => cert.isVisible).sort((a, b) => a.sortOrder - b.sortOrder),
    [certificates],
  );

  const counts = useMemo(() => {
    const result = {} as Record<keyof typeof categoryMeta, number>;
    for (const key of Object.keys(categoryMeta) as (keyof typeof categoryMeta)[]) {
      result[key] = items.filter((cert) => cert.category === key).length;
    }
    return result;
  }, [items]);

  const filtered = useMemo(
    () =>
      items.filter((cert) => {
        const query = search.toLowerCase();
        return (
          (category === "ALL" || cert.category === category) &&
          (!query || `${cert.title} ${cert.description} ${cert.issuer}`.toLowerCase().includes(query))
        );
      }),
    [items, search, category],
  );

  const featured = filtered[0];
  const archive = filtered.slice(1, visibleCount + 1);
  const years = [...new Set(archive.map((cert) => yearOf(cert.issueDate)))].sort((a, b) => b - a);
  const epochYears = items.map((cert) => yearOf(cert.issueDate));
  const epochRange = epochYears.length
    ? `${Math.min(...epochYears)} to ${Math.max(...epochYears)}`
    : "N/A";

  const reset = () => setVisibleCount(ITEMS_PER_PAGE);

  return (
    <main className="min-h-screen bg-background text-[#1b1b1b]">
      <div className="mx-auto w-full px-[5.5vw] py-10">
        <div className="space-y-12">
          <section className="grid grid-cols-1 gap-6 border-b-2 border-[#1b1b1b] pb-10 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col gap-12 lg:col-span-7">
              <div>
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span className={`${mono} bg-[#1b1b1b] px-2.5 py-1 text-[#faf6ee]`}>
                    {"02 // MILESTONES"}
                  </span>
                  <span
                    className={`${mono} min-w-0 break-words border-2 border-[#1b1b1b] bg-[#fffdf7] px-2.5 py-0.5 shadow-[2px_2px_0_#1b1b1b]`}
                  >
                    {"VERIFIED ARCHIVE // CONTINUOUS EVOLUTION"}
                  </span>
                </div>
                <h1
                  className="mt-8 font-serif uppercase"
                  style={{
                    fontSize: "clamp(40px, 6vw, 64px)",
                    lineHeight: "1.09",
                    letterSpacing: "-0.9px",
                    marginBottom: 0,
                    fontWeight: 500,
                  }}
                >
                  Milestones worth remembering.
                </h1>
                <p className="mt-5 max-w-[576px] font-serif text-[17px] leading-[1.65] text-[#58413f] sm:text-[18px]">
                  A structured record of engineering achievements, certifications, and research
                  fellowships that shaped my journey. Documenting cloud-native architecture, systems
                  benchmarking, and verifiable open-source impact.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Stat label="TOTAL LOGGED" value={`${String(items.length).padStart(2, "0")} UNITS`} color="text-[#a9362e]" />
                <Stat label="EPOCHS" value={epochRange} />
                <Stat label="INTEGRITY" value="100% VERIFIED" color="text-[#006c49]" />
              </div>
            </div>
            <div className="h-full lg:col-span-5">
              <ArchiveIllustration />
            </div>
          </section>

          {featured && <FeaturedAchievement cert={featured} onSelect={setModalCert} />}

          <section
            className={`${border} flex flex-col gap-3 bg-[#fffdf7] p-3 shadow-[3px_3px_0_#1b1b1b] lg:flex-row lg:items-center lg:justify-between`}
          >
            <div className="flex flex-wrap gap-1.5">
              {filterOptions.map((value) => {
                const active = category === value;
                const count = value === "ALL" ? items.length : counts[value];
                const label = value === "ALL" ? "ALL" : categoryMeta[value].label;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setCategory(value);
                      reset();
                    }}
                    className={`${mono} border-2 border-[#1b1b1b] px-2.5 py-2 transition-colors ${
                      active
                        ? "bg-[#f16b5e] text-[#fffdf7] shadow-[2px_2px_0_#1b1b1b]"
                        : "bg-[#fffdf7] hover:bg-[#faf6ee]"
                    } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
                  >
                    {`${label} [${String(count).padStart(2, "0")}]`}
                  </button>
                );
              })}
            </div>
            <label className="relative block w-full lg:max-w-xs">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[#58413f]"
              />
              <input
                aria-label="Search achievements"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  reset();
                }}
                placeholder="Filter achievements, issuers, years..."
                className={`${mono} h-10 w-full border-2 border-[#1b1b1b] bg-[#faf6ee] pl-9 pr-3 normal-case tracking-normal outline-none placeholder:text-[#8b716e] focus-visible:ring-2 focus-visible:ring-[#f16b5e]`}
              />
            </label>
          </section>

          {filtered.length === 0 ? (
            <div className={`${border} bg-[#fffdf7] p-10 text-center font-serif text-[#58413f]`}>
              No achievements match your search.
            </div>
          ) : (
            <section className="space-y-8">
              {years.map((year, index) => {
                const group = archive.filter((cert) => yearOf(cert.issueDate) === year);
                return (
                  <div key={year}>
                    <div className="mb-3 flex items-end justify-between gap-3 border-b-2 border-[#1b1b1b] pb-1.5">
                      <h2
                        className={`${mono} flex items-center gap-2`}
                        style={{
                          fontSize: "24px",
                          lineHeight: "30px",
                          letterSpacing: "1px",
                          marginBottom: 0,
                          fontWeight: 700,
                        }}
                      >
                        <span aria-hidden="true" className="size-2.5 shrink-0 bg-[#a9362e]" />
                        {`${year} // ${groupLabel(index, years.length)}`}
                      </h2>
                      <span className={`${mono} shrink-0 text-[#8b716e]`}>
                        {`[${String(group.length).padStart(2, "0")} RECORDS]`}
                      </span>
                    </div>
                    <div className="grid min-w-0 gap-4 md:grid-cols-2">
                      {group.map((cert) => (
                        <AchievementCard key={cert.id} cert={cert} onSelect={setModalCert} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {visibleCount < filtered.length - 1 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + ITEMS_PER_PAGE)}
                className={`${mono} border-2 border-[#1b1b1b] bg-[#fffdf7] px-5 py-2.5 shadow-[2px_2px_0_#1b1b1b] transition-colors hover:bg-[#faf6ee] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
              >
                {"LOAD MORE MILESTONES [↓]"}
              </button>
            </div>
          )}

          <IntegrityCommitment />
          <JourneyPanel />
        </div>
      </div>

      {modalCert && (
        <CertificateModal cert={modalCert as Certificate} onClose={() => setModalCert(null)} />
      )}
    </main>
  );
}

function Stat({
  label,
  value,
  color = "text-[#1b1b1b]",
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div className={`${border} bg-[#fffdf7] p-3.5 shadow-[3px_3px_0_#1b1b1b]`}>
      <p className={`${mono} text-[#8b716e]`}>{label}</p>
      <p className={`mt-1 font-serif text-2xl font-bold tracking-[-.02em] ${color}`}>{value}</p>
    </div>
  );
}

function ArchiveIllustration() {
  return (
    <div className={`${border} flex h-full flex-col bg-[#fffdf7] p-4 shadow-[4px_4px_0_#1b1b1b]`}>
      <div className={`${mono} flex items-center justify-between gap-3 border-b-2 border-[#1b1b1b] pb-3`}>
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#f16b5e]" />
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#fffdf7]" />
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#006c49]" />
        </span>
        <span className="truncate text-[#58413f]">{"FIG. 05 // CREDENTIAL_ARCHIVE.RAW"}</span>
      </div>

      <div className="relative flex min-h-[196px] flex-1 items-end justify-center gap-2 px-1 pt-6">
        <div className="absolute inset-x-0 bottom-0 border-t-2 border-dashed border-[#1b1b1b]" />

        <div className="relative z-10 flex h-20 w-1/4 flex-col justify-between border-2 border-[#1b1b1b] bg-[#faf6ee] p-2">
          <Check className="size-4 text-[#006c49]" aria-hidden="true" />
          <span className={`${mono} text-[9px]`}>STG.01</span>
        </div>

        <div className="relative z-10 flex h-28 w-1/3 flex-col items-center justify-between border-2 border-[#1b1b1b] bg-[#f16b5e] p-2 text-[#fffdf7]">
          <span className="flex size-5 items-center justify-center rounded-full border-2 border-[#1b1b1b] bg-[#fffdf7] text-[#1b1b1b]">
            <Plus className="size-3" aria-hidden="true" />
          </span>
          <span className={`${mono} text-center text-[9px] leading-tight`}>VERIFIED NODE</span>
          <span className={`${mono} text-center text-[9px] leading-tight`}>{"RANK: ARCHITECT"}</span>
        </div>

        <div className="relative z-10 flex h-24 w-1/4 flex-col justify-between border-2 border-[#1b1b1b] bg-[#faf6ee] p-2">
          <span className={`${mono} w-fit border border-[#006c49] px-1 text-[9px] text-[#006c49]`}>
            VERIFIED
          </span>
          <span className={`${mono} text-[9px]`}>CREDENTIAL</span>
          <span className={`${mono} text-[9px] text-[#8b716e]`}>ACCREDITED</span>
        </div>
      </div>

      <div
        className={`${mono} mt-4 flex items-center justify-between gap-2 border border-[#1b1b1b] bg-[#faf6ee] px-2 py-2 text-[9px]`}
      >
        <span className="flex min-w-0 items-center gap-1">
          <ShieldCheck className="size-3 shrink-0 text-[#a9362e]" aria-hidden="true" />
          <span className="truncate">{"LEDGER SYNC // SHA-256 VALIDATED"}</span>
        </span>
        <span className="shrink-0 text-[#8b716e]">LOC: SFO/WEST</span>
      </div>
    </div>
  );
}

function FeaturedAchievement({
  cert,
  onSelect,
}: {
  cert: CertificateListItem;
  onSelect: (cert: CertificateListItem) => void;
}) {
  const meta = categoryMeta[cert.category];
  const Icon = meta.Icon;
  const secondaryClass = `${mono} inline-flex items-center gap-2 border-2 border-[#1b1b1b] bg-[#fffdf7] px-4 py-2.5 shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`;
  const hasLink = cert.credentialUrl && cert.credentialUrl !== "#";

  return (
    <section>
      <div className={`${mono} mb-2 flex items-center justify-between gap-3 text-[#a9362e]`}>
        <span>{"★ LEAD RECOGNITION // HIGHEST DISTINCTION"}</span>
        <span className="shrink-0 text-[#8b716e]">
          {recordCode(cert.category, cert.issueDate)}
        </span>
      </div>

      <article
        className={`relative grid gap-6 ${border} bg-[#fffdf7] p-5 shadow-[4px_4px_0_#1b1b1b] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}
      >
        <span
          className={`${mono} absolute -top-3 right-6 border-2 border-[#1b1b1b] bg-[#f16b5e] px-2 py-0.5 text-[#fffdf7] shadow-[2px_2px_0_#1b1b1b]`}
        >
          HONORED
        </span>

        <div className={`${border} bg-[#faf6ee] p-4`}>
          <div
            className={`${mono} flex items-center justify-between gap-2 border-b border-[#1b1b1b] pb-2`}
          >
            <span>ATTESTATION PROTOCOL</span>
            <span className="flex shrink-0 items-center gap-1 text-[#006c49]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[#006c49]" />
              ACTIVE STATUS
            </span>
          </div>

          <div className="flex items-center gap-4 py-6">
            <div
              className={`${border} flex size-14 shrink-0 items-center justify-center bg-[#fffdf7] shadow-[2px_2px_0_#1b1b1b] ${meta.text}`}
            >
              <Icon className="size-7" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className={`${mono}`}>VERIFIED CREDENTIAL</p>
              <p className={`${mono} mt-1 truncate text-[#58413f]`}>{`HASH: ${hashOf(cert.id)}`}</p>
              <p className={`${mono} mt-1 text-[#8b716e]`}>EXPIRY: PERPETUAL RECORD</p>
            </div>
          </div>

          <div
            className={`${mono} flex items-center justify-between gap-2 border-t border-[#e8e0d3] pt-2`}
          >
            <span className="truncate">{`SEAL NUMBER: ${cert.id.slice(0, 5).toUpperCase()}-US`}</span>
            <span className="shrink-0 bg-[#1b1b1b] px-1 text-[#faf6ee]">SIG: VALID</span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`${mono} border border-[#1b1b1b] bg-[#f16b5e] px-2 py-1 text-[#fffdf7]`}>
              {meta.label}
            </span>
            <span className={`${mono} text-[#8b716e]`}>
              {dateFormatter.format(new Date(cert.issueDate)).toUpperCase()}
            </span>
          </div>

          <h2
            className="mt-4 font-serif"
            style={{
              fontSize: "36px",
              lineHeight: "40px",
              letterSpacing: "-0.9px",
              marginBottom: 0,
              fontWeight: 700,
            }}
          >
            {cert.title}
          </h2>

          <p className={`${mono} mt-3 flex items-center gap-1.5 text-[#a9362e]`}>
            <Building2 className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{cert.issuer}</span>
          </p>

          <p className="mt-4 font-serif leading-6 text-[#58413f]">{cert.description}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelect(cert)}
              className={`${mono} inline-flex items-center gap-2 border-2 border-[#1b1b1b] bg-[#f16b5e] px-4 py-2.5 text-[#fffdf7] shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
            >
              VIEW CREDENTIAL
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </button>

            {hasLink ? (
              <a
                href={cert.credentialUrl ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className={secondaryClass}
              >
                {"INSPECT RESEARCH SPEC [RFC]"}
              </a>
            ) : (
              <button type="button" onClick={() => onSelect(cert)} className={secondaryClass}>
                {"INSPECT RESEARCH SPEC [RFC]"}
              </button>
            )}
          </div>
        </div>
      </article>
    </section>
  );
}

function AchievementCard({
  cert,
  onSelect,
}: {
  cert: CertificateListItem;
  onSelect: (cert: CertificateListItem) => void;
}) {
  const meta = categoryMeta[cert.category];
  const Icon = meta.Icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(cert)}
      aria-label={`View achievement: ${cert.title}`}
      className={`${border} min-w-0 flex h-full w-full flex-col bg-[#fffdf7] text-left shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
    >
      <div
        className={`${mono} flex items-center justify-between gap-3 border-b-2 border-[#1b1b1b] bg-[#faf6ee] px-5 py-3`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Icon className={`size-3 shrink-0 ${meta.text}`} aria-hidden="true" />
          <span className="truncate">{meta.label}</span>
        </span>
        <span className="shrink-0 text-[#8b716e]">
          {dateFormatter.format(new Date(cert.issueDate)).toUpperCase()}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3 border-2 border-[#1b1b1b] bg-[#faf6ee] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className={`flex size-10 shrink-0 items-center justify-center border-2 border-[#1b1b1b] bg-[#fffdf7] shadow-[2px_2px_0_#1b1b1b] ${meta.text}`}
            >
              <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className={`${mono} block truncate`}>
                {recordCode(cert.category, cert.issueDate)}
              </span>
              <span className={`${mono} mt-0.5 block truncate text-[9px] text-[#8b716e]`}>
                {specimenLabel[cert.category]}
              </span>
            </span>
          </div>
          <span
            className={`${mono} shrink-0 border border-[#1b1b1b] bg-[#fffdf7] px-1.5 py-0.5 text-[9px]`}
          >
            {badgeLabel[cert.category]}
          </span>
        </div>

        <h3
          className="mt-4 font-serif font-bold"
          style={{
            fontSize: "20px",
            lineHeight: "26px",
            letterSpacing: "-0.1px",
            marginBottom: 0,
          }}
        >
          {cert.title}
        </h3>

        <p className={`${mono} mt-2 flex items-center gap-1.5 text-[#a9362e]`}>
          <Building2 className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{cert.issuer}</span>
        </p>

        <p className="mt-4 line-clamp-3 font-serif text-sm leading-6 text-[#58413f]">
          {cert.description}
        </p>
      </div>

      <div
        className={`${mono} mt-auto flex items-center justify-between gap-3 border-t-2 border-[#1b1b1b] px-5 py-3`}
      >
        <span className="truncate text-[#8b716e]">
          {recordLabel[cert.category]}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-[#a9362e]">
          {actionLabel[cert.category]}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </span>
      </div>
    </button>
  );
}

function IntegrityCommitment() {
  return (
    <section
      className={`${border} flex flex-col gap-4 bg-[#fffdf7] p-4 shadow-[3px_3px_0_#1b1b1b] sm:flex-row sm:items-center sm:gap-5`}
    >
      <span
        className={`flex size-12 shrink-0 items-center justify-center border-2 border-[#1b1b1b] bg-[#faf6ee] text-[#a9362e] shadow-[2px_2px_0_#1b1b1b]`}
      >
        <ShieldCheck className="size-6" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h2
          className={`${mono}`}
          style={{
            fontSize: "12px",
            lineHeight: "16px",
            letterSpacing: "0.96px",
            marginBottom: 0,
            fontWeight: 700,
          }}
        >
          VERIFIABLE INTEGRITY COMMITMENT
        </h2>
        <p className="mt-1 font-serif text-[13px] leading-[18px] text-[#58413f]">
          All credentials, competition awards, and certifications logged here are cryptographically
          verified via public registrar entries, public commit histories, or institutional
          certificates.
        </p>
      </div>
      <span
        className={`${mono} shrink-0 self-start border-2 border-[#1b1b1b] bg-[#faf6ee] px-2.5 py-1.5 sm:self-center`}
      >
        PGP: 4A71 908E F2B1
      </span>
    </section>
  );
}

function JourneyPanel() {
  const primary =
    `${mono} inline-flex items-center gap-2 border-2 border-[#1b1b1b] bg-[#f16b5e] px-4 py-2.5 text-[#fffdf7] shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`;
  const secondary =
    `${mono} inline-flex items-center gap-2 border-2 border-[#1b1b1b] bg-[#fffdf7] px-4 py-2.5 shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`;

  return (
    <section className={`${border} bg-[#fffdf7] p-6 shadow-[4px_4px_0_#1b1b1b] lg:p-8`}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <p className={`${mono} text-[#a9362e]`}>{"// NEXT HORIZONS"}</p>
          <h2
            className="mt-2 font-serif"
            style={{
              fontSize: "36px",
              lineHeight: "40px",
              letterSpacing: "-0.9px",
              marginBottom: 0,
              fontWeight: 700,
            }}
          >
            The journey continues.
          </h2>
          <p className="mt-3 font-serif text-[15px] leading-[24px] text-[#58413f]">
            Every project, experiment, and milestone is an incremental stepping stone toward
            building more resilient, human-centered systems. Browse live architectures or review
            background profile.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/projects" className={primary}>
            EXPLORE PROJECTS
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <Link href="/about" className={secondary}>
            MORE ABOUT ME
            <User className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
