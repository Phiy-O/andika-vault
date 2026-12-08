import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronLeft,
  ExternalLink,
  GitBranch,
} from "lucide-react";
import { PublicShell } from "../../../components/layout/PublicShell";
import { projectService } from "@/src/services";
import { optimizeCloudinaryUrl } from "@/src/lib/cloudinary-url";
import {
  DEFAULT_PROJECT_THUMBNAIL,
  resolveThumbnail,
} from "@/src/lib/default-thumbnails";
import { ScreenshotSlider } from "@/components/projects/ScreenshotSlider";
import { requireAdmin } from "@/src/lib/auth";
import { sanitizeContent } from "@/src/lib/sanitize";
import { getSiteUrl } from "@/src/lib/site-url";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBreadcrumbSchema } from "@/src/lib/structured-data";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

const mono = "font-mono text-[10px] font-bold uppercase tracking-[.1em]";
const border = "border-2 border-[#1b1b1b]";
const sectionTitleStyle = {
  fontFamily: "var(--font-space-grotesk)",
  fontSize: "24px",
  lineHeight: "30px",
  letterSpacing: "-0.36px",
  marginBottom: 0,
  fontWeight: 700,
} as const;

type CategoryMeta = {
  label: string;
  badge: string;
  dot: string;
};

const categoryMeta: Record<string, CategoryMeta> = {
  product: {
    label: "PRODUCT / APPLICATION",
    badge: "bg-[#a9362e] text-[#fffdf7]",
    dot: "bg-[#f16b5e]",
  },
  tool: {
    label: "TOOL / SYSTEM",
    badge: "bg-[#0062a1] text-[#fffdf7]",
    dot: "bg-[#0062a1]",
  },
};

function getCategoryMeta(category: string): CategoryMeta {
  return (
    categoryMeta[category] ?? {
      label: category.replace(/[-_]+/g, " ").toUpperCase(),
      badge: "bg-[#1b1b1b] text-[#fffdf7]",
      dot: "bg-[#8b716e]",
    }
  );
}

function formatMonthYear(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(date)
    .toUpperCase();
}

type CaseStudySection = {
  title: string;
  blocks: string[];
};

function parseCaseStudy(body: string): CaseStudySection[] {
  const normalized = body.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const blocks = normalized
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const sections: CaseStudySection[] = [];
  let current: CaseStudySection | null = null;

  for (const block of blocks) {
    const heading = block.match(/^#{2,3}\s+(.+)$/);
    if (heading) {
      current = {
        title: heading[1].replace(/[*_`#]/g, "").trim().toUpperCase(),
        blocks: [],
      };
      sections.push(current);
      continue;
    }

    if (!current) {
      current = { title: "PROJECT DETAILS", blocks: [] };
      sections.push(current);
    }

    current.blocks.push(block);
  }

  return sections;
}

function renderInline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-bold text-[#1b1b1b]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function MarkdownBlock({ block }: { block: string }) {
  const trimmed = block.trim();

  if (
    trimmed.startsWith("**") &&
    trimmed.endsWith("**") &&
    !trimmed.slice(2, -2).includes("**")
  ) {
    return (
      <div className="border-l-4 border-[#a9362e] bg-[#fffdf7] px-4 py-3 font-serif text-[17px] font-semibold leading-[1.7] text-[#1b1b1b] shadow-[2px_2px_0_#1b1b1b]">
        {trimmed.slice(2, -2)}
      </div>
    );
  }

  if (/^([-*]|\d+\.)\s+/m.test(trimmed)) {
    const ordered = /^\d+\.\s+/m.test(trimmed);
    const items = trimmed
      .split("\n")
      .map((line) => line.replace(/^([-*]|\d+\.)\s+/, "").trim())
      .filter(Boolean);
    const ListTag = ordered ? "ol" : "ul";

    return (
      <ListTag
        className={`space-y-2 pl-5 font-serif text-[17px] leading-[1.75] text-[#58413f] marker:text-[#a9362e] ${
          ordered ? "list-decimal" : "list-disc"
        }`}
      >
        {items.map((item, index) => (
          <li key={index}>{renderInline(item)}</li>
        ))}
      </ListTag>
    );
  }

  if (trimmed.startsWith(">")) {
    return (
      <blockquote className="border-l-4 border-[#1b1b1b] bg-[#fffdf7] px-4 py-3 font-serif text-[17px] italic leading-[1.7] text-[#58413f]">
        {trimmed.replace(/^>\s?/gm, "")}
      </blockquote>
    );
  }

  return (
    <p className="whitespace-pre-line font-serif text-[17px] leading-[1.8] text-[#58413f] sm:text-[18px]">
      {renderInline(trimmed)}
    </p>
  );
}

function SectionHeading({
  index,
  title,
}: {
  index: number;
  title: string;
}) {
  return (
    <>
      <p className={`${mono} text-[#a9362e]`}>
        {`CASE STUDY // ${String(index + 1).padStart(2, "0")}`}
      </p>
      <h2 className="mt-2 uppercase" style={sectionTitleStyle}>
        {title}
      </h2>
    </>
  );
}

function CaseStudySection({
  section,
  index,
}: {
  section: CaseStudySection;
  index: number;
}) {
  return (
    <section className="grid gap-6 border-t-2 border-[#1b1b1b] pt-8 lg:grid-cols-12">
      <div className="lg:col-span-3">
        <SectionHeading index={index} title={section.title} />
      </div>
      <div className="min-w-0 space-y-5 lg:col-span-9">
        {section.blocks.map((block, blockIndex) => (
          <MarkdownBlock key={blockIndex} block={block} />
        ))}
      </div>
    </section>
  );
}

function DataRow({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[#e8e0d3] pb-2 last:border-b-0 last:pb-0">
      <dt className={`${mono} text-[#8b716e]`}>{label}</dt>
      <dd
        className={`${mono} text-right ${accent ? "text-[#006c49]" : "text-[#1b1b1b]"}`}
      >
        {value}
      </dd>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const canPreview = await requireAdmin();
  const project = canPreview
    ? await projectService.getBySlug(slug)
    : await projectService.getVisibleBySlug(slug);
  if (!project) return { title: "Projects | Andika" };
  const siteUrl = getSiteUrl();
  const fallbackImage = resolveThumbnail(
    project.screenshots?.[0],
    `${siteUrl}${DEFAULT_PROJECT_THUMBNAIL}`,
  );
  const image = resolveThumbnail(project.thumbnail, fallbackImage);
  return {
    title: `${project.title} | Andika`,
    description: project.description,
    openGraph: {
      title: `${project.title} | Andika`,
      description: project.description,
      type: "article",
      url: `/projects/${project.slug}`,
      images: [{ url: image, alt: `${project.title} cover` }],
    },
    twitter: { card: "summary_large_image", images: [image] },
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export async function generateStaticParams() {
  const projects = await projectService.getVisible();
  return projects
    .filter((p) => p.isVisible)
    .map((project) => ({ slug: project.slug }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const canPreview = await requireAdmin();
  const project = canPreview
    ? await projectService.getBySlug(slug)
    : await projectService.getVisibleBySlug(slug);
  if (!project) notFound();

  const meta = getCategoryMeta(project.category);
  const live = Boolean(project.liveUrl && project.liveUrl !== "#");
  const hasGithub = Boolean(project.githubUrl && project.githubUrl !== "#");
  const screenshots = project.screenshots.map((image) =>
    resolveThumbnail(image, DEFAULT_PROJECT_THUMBNAIL),
  );
  const heroImage = resolveThumbnail(
    project.thumbnail,
    screenshots[0] || DEFAULT_PROJECT_THUMBNAIL,
  );
  const isHtml = project.body.trimStart().startsWith("<");
  const sections = isHtml ? [] : parseCaseStudy(project.body);
  const siteUrl = getSiteUrl();

  return (
    <PublicShell>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", url: siteUrl },
          { name: "Projects", url: `${siteUrl}/projects` },
          { name: project.title, url: `${siteUrl}/projects/${project.slug}` },
        ])}
      />
      <main className="bg-background px-[5.5vw] pb-24 pt-16 text-foreground max-md:px-4">
        <article className="mx-auto w-full max-w-[1100px]">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/projects"
              className={`${mono} inline-flex items-center gap-1.5 border-2 border-[#1b1b1b] bg-[#fffdf7] px-3 py-2 shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
            >
              <ChevronLeft size={14} aria-hidden="true" />
              BACK TO PROJECTS
            </Link>
            <span className={`${mono} text-[#58413f]`}>
              {`PROJECT FILE // ${project.slug.replace(/-/g, "_").toUpperCase()}`}
            </span>
          </div>

          <div
            className={`${mono} flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1b1b1b] pb-2`}
          >
            <span className="flex items-center gap-1.5 text-[#006c49]">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-[#006c49]"
              />
              {live ? "IN PRODUCTION / ACTIVE" : "STABLE BUILD / NOT DEPLOYED"}
            </span>
            <span className="text-[#58413f]">
              {`REF: ${project.id.slice(0, 8).toUpperCase()} // UPDATED ${formatMonthYear(project.updatedAt)}`}
            </span>
          </div>

          <header className="pt-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`${mono} border border-[#1b1b1b] px-2 py-1 ${meta.badge}`}>
                {meta.label}
              </span>
              {project.featured && (
                <span className={`${mono} border border-[#1b1b1b] bg-[#1b1b1b] px-2 py-1 text-[#faf6ee]`}>
                  FLAGSHIP BUILD
                </span>
              )}
            </div>

            <h1
              className="mt-6 font-serif uppercase text-balance"
              style={{
                fontSize: "clamp(42px, 6vw, 72px)",
                lineHeight: "0.98",
                letterSpacing: "-0.9px",
                marginBottom: 0,
                fontWeight: 500,
              }}
            >
              {project.title}
            </h1>

            <p className="mt-5 max-w-[720px] font-serif text-[18px] leading-[1.7] text-[#58413f] sm:text-[20px]">
              {project.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className={`${mono} border border-[#1b1b1b] bg-[#faf6ee] px-[9px] py-[3px]`}
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              {live && project.liveUrl && (
                <Link
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border-2 border-[#1b1b1b] bg-[#f16b5e] px-[18px] py-3 font-space text-[14px] font-bold uppercase text-[#fffdf7] shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  OPEN LIVE BUILD
                </Link>
              )}
              {hasGithub && project.githubUrl && (
                <Link
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${mono} inline-flex items-center gap-2 border-2 border-[#1b1b1b] bg-[#fffdf7] px-[18px] py-3 shadow-[2px_2px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
                >
                  <GitBranch size={16} aria-hidden="true" />
                  SOURCE CODE
                </Link>
              )}
            </div>
          </header>

          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {heroImage && (
                <div className={`${border} bg-[#fffdf7] p-2 shadow-[4px_4px_0_#1b1b1b]`}>
                  <div className="relative aspect-[16/10] overflow-hidden border border-[#1b1b1b] bg-[#faf6ee]">
                    <Image
                      src={optimizeCloudinaryUrl(heroImage, 1600)}
                      alt={`${project.title} cover`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            <aside
              className={`${border} flex flex-col bg-[#fffdf7] p-4 shadow-[4px_4px_0_#1b1b1b] lg:col-span-4`}
            >
              <div
                className={`${mono} flex items-center justify-between gap-2 border-b-2 border-[#1b1b1b] pb-3`}
              >
                <span>PROJECT DATA</span>
                <span className="flex items-center gap-1 text-[#006c49]">
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${meta.dot}`}
                  />
                  SYS
                </span>
              </div>

              <dl className="mt-4 space-y-3">
                <DataRow label="CATEGORY" value={meta.label} />
                <DataRow
                  label="STATUS"
                  value={live ? "LIVE BUILD" : "STABLE BUILD"}
                  accent={live}
                />
                <DataRow
                  label="STACK"
                  value={`${project.techStack.length} MODULES`}
                />
                <DataRow label="UPDATED" value={formatMonthYear(project.updatedAt)} />
                <DataRow
                  label="ACCESS"
                  value={project.isVisible ? "PUBLIC" : "PREVIEW"}
                />
              </dl>

              <div className="mt-5 flex min-h-0 flex-1 flex-col border-t border-[#e8e0d3] pt-3">
                <p className={`${mono} text-[#8b716e]`}>MODULE INDEX</p>
                <ul className="mt-2 flex flex-1 flex-col gap-1.5">
                  {project.techStack.map((tech, index) => (
                    <li
                      key={tech}
                      className={`${mono} flex flex-1 items-center justify-between gap-2 border border-[#e8e0d3] bg-[#faf6ee] px-2 py-1.5`}
                    >
                      <span className="truncate">{tech}</span>
                      <span className="shrink-0 text-[#a9362e]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`${mono} mt-4 border-t border-[#e8e0d3] pt-3 text-[#8b716e]`}>
                <p>{`REF: ${project.id.slice(0, 8).toUpperCase()}`}</p>
                <p className="mt-1">{`SLUG: /${project.slug}`}</p>
              </div>
            </aside>
          </div>

          <div className="mt-12">
            {isHtml ? (
              <section className="border-t-2 border-[#1b1b1b] pt-8">
                <div className="mb-6">
                  <SectionHeading index={0} title="PROJECT DETAILS" />
                </div>
                <div
                  className="prose-content max-w-none border-2 border-[#1b1b1b] bg-[#fffdf7] p-6 shadow-[4px_4px_0_#1b1b1b]"
                  dangerouslySetInnerHTML={{ __html: sanitizeContent(project.body) }}
                />
              </section>
            ) : sections.length > 0 ? (
              <div className="space-y-10">
                {sections.map((section, index) => (
                  <CaseStudySection
                    key={`${section.title}-${index}`}
                    section={section}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <section className="border-t-2 border-[#1b1b1b] pt-8">
                <SectionHeading index={0} title="PROJECT DETAILS" />
                <p className="mt-5 max-w-[720px] font-serif text-[18px] leading-[1.8] text-[#58413f]">
                  No case study notes have been added yet.
                </p>
              </section>
            )}
          </div>

          {screenshots.length > 0 && (
            <section className="mt-12 border-t-2 border-[#1b1b1b] pt-8">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#1b1b1b] pb-2">
                <div>
                  <p className={`${mono} text-[#a9362e]`}>
                    VISUAL EVIDENCE // CAPTURE LOG
                  </p>
                  <h2 className="mt-2 uppercase" style={sectionTitleStyle}>
                    SCREENSHOTS
                  </h2>
                </div>
                <span className={`${mono} shrink-0 text-[#8b716e]`}>
                  {`[${String(screenshots.length).padStart(2, "0")} ${screenshots.length === 1 ? "FRAME" : "FRAMES"}]`}
                </span>
              </div>
              <div className={`${border} bg-[#fffdf7] p-3 shadow-[4px_4px_0_#1b1b1b]`}>
                <ScreenshotSlider
                  images={screenshots}
                  title={project.title}
                />
              </div>
            </section>
          )}

          <section
            className={`${border} mt-14 flex flex-col gap-4 bg-[#1b1b1b] p-5 text-[#faf6ee] shadow-[4px_4px_0_#f16b5e] sm:flex-row sm:items-center sm:justify-between`}
          >
            <div>
              <p className={`${mono} text-[#f16b5e]`}>
                PROJECT FILE // END OF RECORD
              </p>
              <p className="mt-2 font-serif text-xl font-bold">
                More builds are waiting in the archive.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/projects"
                className={`${mono} inline-flex items-center gap-2 border-2 border-[#faf6ee] px-4 py-2 text-[#faf6ee] transition-colors hover:bg-[#faf6ee] hover:text-[#1b1b1b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
              >
                BACK TO PROJECTS
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={`${mono} inline-flex items-center gap-2 border-2 border-[#f16b5e] bg-[#f16b5e] px-4 py-2 text-[#1b1b1b] transition-colors hover:bg-[#faf6ee] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
              >
                START A BUILD
              </Link>
            </div>
          </section>
        </article>
      </main>
    </PublicShell>
  );
}
