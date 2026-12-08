"use client";

import { ArrowUpRight, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { optimizeCloudinaryUrl } from "@/src/lib/cloudinary-url";
import {
  DEFAULT_PROJECT_THUMBNAIL,
  resolveThumbnail,
} from "@/src/lib/default-thumbnails";
import type { ProjectListItem } from "@/src/types";

type FilterOption = "all" | "featured" | "product" | "tool";
const ITEMS_PER_PAGE = 6;
const mono = "font-mono text-[10px] font-bold uppercase tracking-[.1em]";
const border = "border-2 border-[#1b1b1b]";
const filters: { value: FilterOption; label: string }[] = [
  { value: "all", label: "ALL PROJECTS" },
  { value: "featured", label: "FLAGSHIP" },
  { value: "product", label: "PRODUCTS" },
  { value: "tool", label: "TOOLS" },
];

type ProjectCardMeta = {
  label: string;
  badge: string;
  dot: string;
  status: string;
};

const projectCardMeta: Record<string, ProjectCardMeta> = {
  product: {
    label: "PRODUCT / APPLICATION",
    badge: "bg-[#a9362e]",
    dot: "bg-[#f16b5e]",
    status: "text-[#ffb4aa]",
  },
  tool: {
    label: "TOOL / SYSTEM",
    badge: "bg-[#0062a1]",
    dot: "bg-[#0062a1]",
    status: "text-[#9ccaff]",
  },
};

function getProjectCardMeta(category: string): ProjectCardMeta {
  return (
    projectCardMeta[category] ?? {
      label: category.replace(/[-_]+/g, " ").toUpperCase(),
      badge: "bg-[#1b1b1b]",
      dot: "bg-[#8b716e]",
      status: "text-[#dcd9d9]",
    }
  );
}

export function ProjectsContent({ projects }: { projects: ProjectListItem[] }) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterOption>("all");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const allProjects = useMemo(
    () =>
      projects
        .filter((p) => p.isVisible)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [projects],
  );
  const filteredProjects = useMemo(
    () =>
      allProjects.filter((project) => {
        const query = search.toLowerCase();
        const matchesFilter =
          activeFilter === "all" ||
          (activeFilter === "featured" && project.featured) ||
          project.category === activeFilter;
        return (
          matchesFilter &&
          (!query ||
            `${project.title} ${project.description} ${project.techStack.join(" ")}`
              .toLowerCase()
              .includes(query))
        );
      }),
    [activeFilter, allProjects, search],
  );
  const featured = filteredProjects.find((project) => project.featured);
  const catalogProjects = filteredProjects.filter(
    (project) => project.id !== featured?.id,
  );
  const catalog = catalogProjects.slice(0, visibleCount);
  const hasMore = visibleCount < catalogProjects.length;
  const reset = () => setVisibleCount(ITEMS_PER_PAGE);

  return (
    <main className="min-h-screen bg-background text-[#1b1b1b]">
      <div className="mx-auto w-full px-[5.5vw] py-10">
        <section className="grid gap-6 border-b-2 border-[#1b1b1b] pb-10 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-12 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`${mono} bg-[#1b1b1b] px-2.5 py-1 text-[#faf6ee]`}>
                  {"03 // SELECTED WORK"}
                </span>
                <span
                  className={`${mono} border-2 border-[#1b1b1b] bg-[#fffdf7] px-2.5 py-0.5 shadow-[2px_2px_0_#1b1b1b]`}
                >
                  {"BUILD ARCHIVE // CONTINUOUS EVOLUTION"}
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
                Systems worth shipping.
              </h1>
              <p className="mt-5 max-w-[576px] font-serif text-[17px] leading-[1.65] text-[#58413f] sm:text-[18px]">
                A structured catalog of products, tools, and engineering experiments
                built through product thinking and systems design. Documenting the
                decisions, trade-offs, and technical details behind each release.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stat
                label="TOTAL SHIPPED"
                value={`${String(allProjects.length).padStart(2, "0")} BUILDS`}
                color="text-[#a9362e]"
              />
              <Stat
                label="FLAGSHIP"
                value={`${String(allProjects.filter((p) => p.featured).length).padStart(2, "0")} FEATURED`}
              />
              <Stat
                label="TECHNOLOGIES"
                value={`${new Set(allProjects.flatMap((p) => p.techStack)).size} TRACKED`}
                color="text-[#006c49]"
              />
            </div>
          </div>
          <div className="h-full lg:col-span-5">
            <Blueprint />
          </div>
        </section>

        {featured && <FeaturedProject project={featured} />}

        <section
          className={`${border} mt-8 flex flex-col gap-3 bg-[#fffdf7] p-3 shadow-[3px_3px_0_#1b1b1b] md:flex-row md:items-center md:justify-between`}
        >
          <div className="flex flex-wrap gap-1">
            {filters.map((filter) => (
              <button
                key={filter.value}
                aria-pressed={activeFilter === filter.value}
                onClick={() => {
                  setActiveFilter(filter.value);
                  reset();
                }}
                className={`${mono} border-2 border-[#1b1b1b] px-3 py-2 ${
                  activeFilter === filter.value
                    ? "bg-[#f16b5e] text-[#630004] shadow-[2px_2px_0_#1b1b1b]"
                    : "bg-[#fffdf7]"
                }`}
              >
                {filter.label} [
                {filter.value === "all"
                  ? allProjects.length
                  : filteredProjectsFor(allProjects, filter.value).length}
                ]
              </button>
            ))}
          </div>
          <label className="relative block w-full md:max-w-xs">
            <Search aria-hidden="true" className="absolute left-2 top-2.5 size-4" />
            <input
              aria-label="Search projects"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                reset();
              }}
              placeholder="Search projects, tools, or stack..."
              className={`${mono} h-10 w-full border-2 border-[#1b1b1b] bg-[#faf6ee] pl-8 pr-2 outline-none focus-visible:ring-2 focus-visible:ring-[#f16b5e]`}
            />
          </label>
        </section>

        <section className="mt-10">
          <div className="mb-6 flex items-center justify-between gap-3 border-b-2 border-[#1b1b1b] pb-[6px]">
            <h2
              className="uppercase"
              style={{
                fontFamily: "var(--font-space-grotesk)",
                fontSize: "24px",
                lineHeight: "30px",
                letterSpacing: "-0.36px",
                marginBottom: 0,
                fontWeight: 700,
              }}
            >
              ENGINEERING CATALOG
            </h2>
            <span className="hidden font-mono text-[12px] font-bold uppercase leading-4 tracking-[.96px] text-[#58413f] sm:block">
              {`GRID: ${String(catalogProjects.length).padStart(2, "0")} ITEMS`}
            </span>
          </div>
          {filteredProjects.length === 0 ? (
            <div
              className={`${border} bg-[#fffdf7] p-10 text-center text-[#58413f]`}
            >
              No projects match your search.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {catalog.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </div>
          )}
          {hasMore && (
            <button
              onClick={() => setVisibleCount((count) => count + ITEMS_PER_PAGE)}
              className={`${mono} mx-auto mt-8 block border-2 border-[#1b1b1b] bg-[#fffdf7] px-5 py-2 shadow-[2px_2px_0_#1b1b1b]`}
            >
              LOAD MORE BUILDS [↙]
            </button>
          )}
        </section>

        <div
          className={`${border} mt-14 flex flex-col gap-4 bg-[#1b1b1b] p-5 text-[#faf6ee] shadow-[4px_4px_0_#f16b5e] sm:flex-row sm:items-center sm:justify-between`}
        >
          <div>
            <p className={`${mono} text-[#f16b5e]`}>
              ARCHIVE ACCESS // CONTINUOUSLY UPDATED
            </p>
            <p className="mt-2 text-xl font-bold">
              More experiments are waiting in the lab.
            </p>
          </div>
          <Link
            href="/contact"
            className={`${mono} border-2 border-[#faf6ee] px-4 py-2 text-[#faf6ee]`}
          >
            START A BUILD ↗
          </Link>
        </div>
      </div>
    </main>
  );
}

function filteredProjectsFor(projects: ProjectListItem[], filter: FilterOption) {
  return projects.filter((project) =>
    filter === "featured" ? project.featured : project.category === filter,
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
      <p className={`mt-1 font-serif text-2xl font-bold tracking-[-.02em] ${color}`}>
        {value}
      </p>
    </div>
  );
}

function Blueprint() {
  return (
    <div className={`${border} flex h-full flex-col bg-[#fffdf7] p-4 shadow-[4px_4px_0_#1b1b1b]`}>
      <div
        className={`${mono} flex items-center justify-between gap-3 border-b-2 border-[#1b1b1b] pb-3`}
      >
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#f16b5e]" />
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#fffdf7]" />
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#006c49]" />
        </span>
        <span className="truncate text-[#58413f]">
          FIG. 04 // SYSTEM_BLUEPRINT
        </span>
      </div>
      <div className="relative flex min-h-[250px] flex-1 items-center justify-center overflow-hidden bg-[#73b8ff] p-8">
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(#1b1b1b_1px,transparent_1px),linear-gradient(90deg,#1b1b1b_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative grid w-full max-w-xs grid-cols-3 gap-2">
          <div className="col-span-2 h-12 border-2 border-[#1b1b1b] bg-[#fffdf7]" />
          <div className="h-12 border-2 border-[#1b1b1b] bg-[#f16b5e]" />
          <div className="h-20 border-2 border-[#1b1b1b] bg-[#f16b5e]" />
          <div className="col-span-2 h-20 border-2 border-[#1b1b1b] bg-[#fffdf7]" />
          <div className="col-span-3 h-8 border-2 border-[#1b1b1b] bg-[#1b1b1b]" />
        </div>
      </div>
      <div
        className={`${mono} mt-4 flex items-center justify-between gap-2 border border-[#1b1b1b] bg-[#faf6ee] px-2 py-2 text-[9px]`}
      >
        <span className="truncate">LAYERS: 03 // GRID LOCKED</span>
        <span className="shrink-0 text-[#8b716e]">v2.4</span>
      </div>
    </div>
  );
}

function FeaturedProject({ project }: { project: ProjectListItem }) {
  const meta = getProjectCardMeta(project.category);
  const live = Boolean(project.liveUrl);

  return (
    <section className="mt-8">
      <article
        className={`${border} flex flex-col bg-[#fffdf7] p-[2px] shadow-[4px_4px_0_#1b1b1b]`}
      >
        <div className="flex flex-wrap items-center justify-between gap-y-1 border-b-2 border-[#1b1b1b] bg-[#faf6ee] px-4 pb-[10px] pt-2">
          <div className="flex flex-wrap items-center gap-1">
            <span className={`${mono} bg-[#a9362e] px-1.5 py-0.5 text-[#fffdf7]`}>
              FLAGSHIP ARCHITECTURE
            </span>
            <span className={`${mono} text-[#58413f]`}>
              {"// SYS_ID: PRJ-01"}
            </span>
          </div>
          <span className={`${mono} flex items-center gap-1 text-[#006c49]`}>
            <span aria-hidden="true" className="size-2 rounded-full bg-[#006c49]" />
            {live ? "IN PRODUCTION / ACTIVE" : "STABLE BUILD / ACTIVE"}
          </span>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-8 border-b-2 border-[#1b1b1b] px-6 py-6 lg:col-span-5 lg:border-b-0 lg:border-r-2 lg:px-10 lg:py-10">
            <div className="space-y-2">
              <span
                className={`${mono} inline-block border border-[#1b1b1b] bg-[#faf6ee] px-1.5 py-0.5 text-[11px] leading-6`}
              >
                {meta.label}
              </span>
              <h2
                className="uppercase"
                style={{
                  fontFamily: "var(--font-space-grotesk)",
                  fontSize: "36px",
                  lineHeight: "40px",
                  letterSpacing: "-0.9px",
                  marginBottom: 0,
                  fontWeight: 700,
                }}
              >
                {project.title}
              </h2>
              <p className="text-[15px] leading-6 text-[#58413f]">
                {project.description}
              </p>
              <div className="flex flex-wrap gap-1 pt-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className={`${mono} border border-[#1b1b1b] bg-[#faf6ee] px-[9px] py-[5px] text-[10px]`}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-[#e8e0d3] pt-[17px]">
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1 border-2 border-[#1b1b1b] bg-[#f16b5e] px-[18px] py-3 font-space text-[14px] font-bold uppercase text-[#fffdf7] shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  VIEW CASE STUDY
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${mono} inline-flex items-center gap-1 border-2 border-[#1b1b1b] bg-[#fffdf7] px-[18px] py-3 shadow-[2px_2px_0_#1b1b1b] transition-transform hover:-translate-y-0.5`}
                  >
                    SOURCE CODE &lt; / &gt;
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="min-w-0 bg-[#1b1b1b] p-6 lg:col-span-7">
            <Terminal project={project} />
          </div>
        </div>
      </article>
    </section>
  );
}

function Terminal({ project }: { project: ProjectListItem }) {
  const primary = project.techStack[0] ?? "runtime";
  const live = Boolean(project.liveUrl);

  return (
    <div className="flex h-full flex-col gap-5 font-mono text-[#dcd9d9]">
      <div className="flex items-center justify-between gap-3 border-b border-[#333] pb-[5px]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex shrink-0 gap-2">
            <span className="size-2.5 rounded-full bg-[#f16b5e]" />
            <span className="size-2.5 rounded-full bg-[#8b716e]" />
            <span className="size-2.5 rounded-full bg-[#006c49]" />
          </span>
          <span className="truncate pl-1 text-[10px] tracking-[1px]">
            {`app.andika.dev/projects/${project.slug}`}
          </span>
        </div>
        <span className="shrink-0 bg-[#a9362e] px-2 py-0.5 text-[10px] uppercase tracking-[0.5px] text-[#fffdf7]">
          {primary}
        </span>
      </div>

      <div className="border border-[#333] bg-[#242424] p-[17px]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p className="font-space text-[20px] font-semibold uppercase leading-[26px] tracking-[-0.2px] text-[#fffdf7]">
            PROJECT RUNTIME &amp; DELIVERY
          </p>
          <span className="text-[15px] uppercase leading-6 text-[#006c49]">
            LIVE MONITOR
          </span>
        </div>
        <p className="mt-1 text-[12px] tracking-[0.96px] text-[#9ccaff]">
          {live
            ? "Build pipeline synced • live deployment active"
            : "Build pipeline synced • stable build archived"}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <Metric
            label="STATUS"
            value={live ? "LIVE" : "STABLE"}
            color="text-[#ffb4aa]"
          />
          <Metric
            label="STACK SIZE"
            value={`${project.techStack.length} MODULES`}
            color="text-[#fffdf7]"
          />
          <Metric
            label="ACCESS"
            value={project.isVisible ? "PUBLIC" : "DRAFT"}
            color="text-[#73b8ff]"
          />
        </div>
      </div>

      <div className="border border-[#333] bg-[#161616] p-[17px] text-[12px] leading-[19.5px]">
        <p className="text-[#dcd9d9]">{"// App Router Route Manifest"}</p>
        <p>
          <span className="text-[#006c49]">GET</span>
          {" /projects → "}
          <span className="text-[#fffdf7]">200 OK</span>
          <span className="text-[#8b716e]"> [14ms]</span>
        </p>
        <p>
          <span className="text-[#006c49]">GET</span>
          {` /projects/${project.slug} → `}
          <span className="text-[#fffdf7]">200 OK</span>
          <span className="text-[#8b716e]"> [42ms]</span>
        </p>
        <p>
          <span className="text-[#006c49]">GET</span>
          {" /api/projects → "}
          <span className="text-[#fffdf7]">200 OK</span>
          <span className="text-[#8b716e]"> [19ms]</span>
        </p>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[1px] text-[#8b716e]">
        <span>{`EDGE WORKER: ${primary}`}</span>
        <span className="text-[#006c49]">
          {project.featured ? "UPTIME 99.98%" : "BUILD VERIFIED"}
        </span>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="border border-[#3d3d3d] bg-[#1a1a1a] p-[9px]">
      <p className="text-[11px] uppercase leading-6 text-[#dcd9d9]">{label}</p>
      <p
        className={`text-[20px] font-bold leading-[26px] tracking-[-0.2px] ${color}`}
      >
        {value}
      </p>
    </div>
  );
}

function ProjectCard({
  project,
  index,
}: {
  project: ProjectListItem;
  index: number;
}) {
  const meta = getProjectCardMeta(project.category);
  const thumbnail = resolveThumbnail(
    project.thumbnail,
    DEFAULT_PROJECT_THUMBNAIL,
  );
  const live = Boolean(project.liveUrl);

  return (
    <article
      className={`${border} flex h-full min-w-0 bg-[#fffdf7] p-[2px] shadow-[3px_3px_0_#1b1b1b]`}
    >
      <Link
        href={`/projects/${project.slug}`}
        aria-label={`View case study: ${project.title}`}
        className="group flex h-full w-full min-w-0 flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="border-b-2 border-[#1b1b1b] bg-[#1b1b1b] px-4 pb-[18px] pt-4">
          <div className="flex min-w-0 items-center justify-between gap-3 border-b border-[#333] pb-[5px]">
            <span className={`${mono} min-w-0 truncate text-[#dcd9d9]`}>
              {`SYS_DIAGRAM // ${project.slug.replace(/-/g, "_").toUpperCase()}`}
            </span>
            <span
              className={`${mono} flex shrink-0 items-center gap-1 ${meta.status}`}
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${meta.dot}`}
              />
              {live ? "IN PRODUCTION" : "STABLE BUILD"}
            </span>
          </div>

          <div className="mt-2 border border-[#1b1b1b] bg-[#fffdf7] p-[9px]">
            <div className="relative aspect-[16/8] overflow-hidden border border-[#1b1b1b] bg-[#faf6ee]">
              <img
                src={optimizeCloudinaryUrl(thumbnail, 800)}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
            <div
              className={`${mono} mt-2 flex min-w-0 items-center justify-between gap-2 border-t border-[#1b1b1b] pt-[5px] text-[9px] text-[#58413f]`}
            >
              <span className="min-w-0 truncate">
                {`STACK: ${project.techStack.slice(0, 3).join(" / ").toUpperCase()}`}
              </span>
              <span className="shrink-0 text-[#006c49]">PARSED</span>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="flex flex-col gap-1 pb-4">
            <div className="flex items-center justify-between gap-3">
              <span
                className={`${mono} px-2 py-0.5 text-[10px] tracking-[1px] text-white ${meta.badge}`}
              >
                {meta.label}
              </span>
              <span className={`${mono} shrink-0 text-[#8b716e]`}>
                {`PRJ_${String(index + 2).padStart(2, "0")}`}
              </span>
            </div>
            <h3
              className="uppercase"
              style={{
                fontFamily: "var(--font-space-grotesk)",
                fontSize: "20px",
                lineHeight: "26px",
                letterSpacing: "-0.2px",
                marginBottom: 0,
                fontWeight: 600,
              }}
            >
              {project.title}
            </h3>
            <p className="line-clamp-3 text-[15px] leading-6 text-[#58413f]">
              {project.description}
            </p>
            <div className="flex flex-wrap gap-1 pt-3">
              {project.techStack.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className={`${mono} border border-[#1b1b1b] bg-[#faf6ee] px-[9px] py-[3px] text-[10px]`}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[#e8e0d3] pt-[9px]">
            <span className="flex items-center gap-1 font-mono text-[12px] font-bold uppercase leading-4 tracking-[.96px] text-[#a9362e]">
              VIEW CASE STUDY
              <ArrowUpRight
                aria-hidden="true"
                className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
            <span className={`${mono} shrink-0 text-[#58413f]`}>
              {`// ${project.category.toUpperCase()}`}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
