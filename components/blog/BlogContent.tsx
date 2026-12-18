"use client";

import { ArrowUpRight, Search, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { optimizeCloudinaryUrl } from "@/src/lib/cloudinary-url";
import {
  DEFAULT_BLOG_THUMBNAIL,
  resolveThumbnail,
} from "@/src/lib/default-thumbnails";
import { sortBlogPosts, type BlogSort } from "@/src/lib/blog-sort";
import { normalizeBlogSearchText } from "@/src/lib/blog-search";
import {
  BLOG_CATEGORY_FILTERS,
  getTopBlogCategory,
  type BlogCategoryFilter,
} from "@/src/lib/blog-categories";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  readTime: string;
  publishedAt: Date;
  thumbnail: string | null;
  isVisible: boolean;
  sortOrder: number;
};

type Category = BlogCategoryFilter;

const ITEMS_PER_PAGE = 6;
const dateFormatter = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const shortDateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const categories: { value: Category; label: string }[] = [
  ...BLOG_CATEGORY_FILTERS,
];
const mono = "font-mono text-[10px] font-bold uppercase tracking-[.1em]";
const border = "border-2 border-[#1b1b1b]";
const sectionTitleStyle = {
  fontFamily: "var(--font-space-grotesk)",
  fontSize: "24px",
  lineHeight: "30px",
  letterSpacing: "-0.36px",
  marginTop: 0,
  marginBottom: 0,
  fontWeight: 700,
} as const;
const heroTitleStyle = {
  fontSize: "clamp(40px, 11vw, 64px)",
  lineHeight: "1.09",
  letterSpacing: "-0.9px",
  marginTop: 0,
  marginBottom: 0,
  fontWeight: 500,
} as const;
const featuredTitleStyle = {
  fontSize: "34px",
  lineHeight: "40px",
  letterSpacing: "-0.7px",
  marginTop: 0,
  marginBottom: 0,
  fontWeight: 500,
} as const;
const cardTitleStyle = {
  fontSize: "20px",
  lineHeight: "26px",
  letterSpacing: "-0.2px",
  marginTop: 0,
  marginBottom: 0,
  fontWeight: 600,
} as const;

export function BlogContent({
  posts,
  views = {},
}: {
  posts: BlogPost[];
  views?: Record<string, number>;
}) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category>("all");
  const [sort, setSort] = useState<BlogSort>("newest");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const allPosts = useMemo(
    () => posts.filter((post) => post.isVisible),
    [posts],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const post of allPosts) {
      const key = post.category.toLowerCase();
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [allPosts]);

  const topCategory = useMemo(
    () => getTopBlogCategory(categoryCounts),
    [categoryCounts],
  );

  const matchingPosts = useMemo(() => {
    const query = normalizeBlogSearchText(search);
    return allPosts.filter((post) => {
      const matchesCategory =
        activeCategory === "all" ||
        post.category.toLowerCase() === activeCategory;
      const searchableText = normalizeBlogSearchText(
        `${post.title} ${post.excerpt} ${post.category} ${post.tags.join(" ")}`,
      );
      const matchesQuery = !query || searchableText.includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, allPosts, search]);

  const filteredPosts = useMemo(
    () => sortBlogPosts(matchingPosts, sort, { views }),
    [matchingPosts, sort, views],
  );
  const featuredPosts = useMemo(
    () => sortBlogPosts(matchingPosts, "newest"),
    [matchingPosts],
  );
  const latestPost = filteredPosts[0];
  const featuredPost = featuredPosts[0] ?? latestPost;
  const archivePosts = filteredPosts.filter(
    (post) => post.id !== featuredPost?.id,
  );
  const featuredIndex = featuredPost
    ? featuredPosts.findIndex((post) => post.id === featuredPost.id) + 1
    : 0;
  const visiblePosts = archivePosts.slice(0, visibleCount);
  const remainingPosts = archivePosts.length;
  const hasMore = visibleCount < remainingPosts;
  const isFiltering =
    search.trim().length > 0 || activeCategory !== "all" || sort !== "newest";
  const latestDate = featuredPosts.length
    ? shortDateFormatter
        .format(new Date(featuredPosts[0].publishedAt))
        .toUpperCase()
    : "N/A";

  const reset = () => setVisibleCount(ITEMS_PER_PAGE);
  const clearFilters = () => {
    setSearch("");
    setActiveCategory("all");
    setSort("newest");
    reset();
  };

  return (
    <main className="min-h-screen bg-background text-[#1b1b1b]">
      <div className="mx-auto w-full px-[5.5vw] py-10">
        <section className="grid gap-6 border-b-2 border-[#1b1b1b] pb-10 lg:grid-cols-12">
          <div className="flex flex-col gap-12 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`${mono} bg-[#1b1b1b] px-2.5 py-1 text-[#faf6ee]`}
                >
                  {"04 // WRITING ARCHIVE"}
                </span>
                <span
                  className={`${mono} border-2 border-[#1b1b1b] bg-[#fffdf7] px-2.5 py-0.5 shadow-[2px_2px_0_#1b1b1b]`}
                >
                  {"FIELD NOTES // SYSTEMS, CRAFT, CURIOSITY"}
                </span>
                <a
                  href="/api/blog/rss"
                  className={`${mono} inline-flex items-center gap-1 border-2 border-[#1b1b1b] bg-[#faf6ee] px-2.5 py-0.5 shadow-[2px_2px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
                >
                  RSS FEED
                  <ArrowUpRight aria-hidden="true" className="size-3" />
                </a>
              </div>
              <div className="mt-8">
                <h1 className="font-serif uppercase" style={heroTitleStyle}>
                  Notes worth keeping.
                </h1>
              </div>
              <div className="mt-5 max-w-[576px]">
                <p className="font-serif text-[17px] leading-[1.65] text-[#58413f] sm:text-[18px]">
                  Practical notes on technology, hobbies and entertainment,
                  and productivity and education. First-hand experiments,
                  useful guides, and ideas worth documenting for everyday life
                  and work.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Stat
                label="TOTAL DISPATCHES"
                value={`${String(allPosts.length).padStart(2, "0")} ENTRIES`}
                color="text-[#a9362e]"
              />
              <Stat
                label="TOP CATEGORY"
                value={
                  topCategory
                    ? `${topCategory.label} [${String(topCategory.count).padStart(2, "0")}]`
                    : "N/A"
                }
                color={topCategory ? "text-[#a9362e]" : "text-[#8b716e]"}
              />
              <Stat
                label="LATEST ENTRY"
                value={latestDate}
                color="text-[#006c49]"
              />
            </div>
          </div>
          <div className="h-full lg:col-span-5">
            <DispatchBlueprint total={allPosts.length} />
          </div>
        </section>

        {featuredPost && (
          <FeaturedDispatch post={featuredPost} index={featuredIndex} />
        )}

        <section
          className={`${border} mt-8 flex flex-col gap-3 bg-[#fffdf7] p-3 shadow-[3px_3px_0_#1b1b1b]`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e8e0d3] pb-2">
            <p
              aria-live="polite"
              className={`${mono} text-[#8b716e]`}
            >
              {`FILTERS // ${String(matchingPosts.length).padStart(2, "0")} RESULTS`}
            </p>
            {isFiltering && (
              <button
                type="button"
                onClick={clearFilters}
                className={`${mono} inline-flex items-center gap-1 border border-[#1b1b1b] bg-[#faf6ee] px-2 py-1 transition-colors hover:bg-[#f16b5e] hover:text-[#630004] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
              >
                <X aria-hidden="true" className="size-3" />
                CLEAR FILTERS
              </button>
            )}
          </div>
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-1">
              {categories.map((category) => (
                <button
                  key={category.value}
                  type="button"
                  aria-pressed={activeCategory === category.value}
                  onClick={() => {
                    setActiveCategory(category.value);
                    reset();
                  }}
                  className={`${mono} border-2 border-[#1b1b1b] px-3 py-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    activeCategory === category.value
                      ? "bg-[#f16b5e] text-[#630004] shadow-[2px_2px_0_#1b1b1b]"
                      : "bg-[#fffdf7] hover:bg-[#faf6ee]"
                  }`}
                >
                  {category.label} [
                  {category.value === "all"
                    ? allPosts.length
                    : (categoryCounts[category.value] ?? 0)}
                  ]
                </button>
              ))}
            </div>
            <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
              <label className="flex w-full items-center gap-2 sm:w-auto">
                <span className={`${mono} shrink-0 text-[#8b716e]`}>SORT:</span>
                <select
                  aria-label="Sort articles"
                  value={sort}
                  onChange={(event) => {
                    const nextSort = event.target.value as BlogSort;
                    if (
                      nextSort === "newest" ||
                      nextSort === "oldest" ||
                      nextSort === "best"
                    ) {
                      setSort(nextSort);
                      reset();
                    }
                  }}
                  className={`${mono} h-10 min-w-0 flex-1 border-2 border-[#1b1b1b] bg-[#faf6ee] px-2 outline-none focus-visible:ring-2 focus-visible:ring-[#f16b5e] sm:w-48 sm:flex-none`}
                >
                  <option value="newest">NEWEST</option>
                  <option value="oldest">OLDEST</option>
                  <option value="best">BEST // 30D VIEWS</option>
                </select>
              </label>
              <div className="relative block w-full sm:w-64 md:max-w-xs">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-2 top-2.5 size-4"
              />
              <input
                type="search"
                aria-label="Search articles"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  reset();
                }}
                placeholder="Search articles, topics, or tags..."
                className={`${mono} h-10 w-full border-2 border-[#1b1b1b] bg-[#faf6ee] pl-8 outline-none focus-visible:ring-2 focus-visible:ring-[#f16b5e] ${
                  search ? "pr-10" : "pr-2"
                }`}
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearch("");
                    reset();
                  }}
                  className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center border border-[#1b1b1b] bg-[#fffdf7] transition-colors hover:bg-[#f16b5e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <X aria-hidden="true" className="size-3" />
                </button>
              )}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#1b1b1b] pb-[6px]">
            <div className="flex flex-col gap-1">
              <p className={`${mono} text-[#8b716e]`}>
                ARCHIVE LEDGER // CHRONOLOGICAL
              </p>
              <h2 className="uppercase" style={sectionTitleStyle}>
                ALL WRITING
              </h2>
            </div>
            <span
              className={`${mono} hidden text-[#58413f] sm:block`}
            >
              {`${String(matchingPosts.length).padStart(2, "0")} DISPATCHES`}
            </span>
          </div>

          {filteredPosts.length === 0 ? (
            <EmptyState
              search={search}
              category={activeCategory}
              onClear={clearFilters}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visiblePosts.map((post, index) => (
                <BlogCard key={post.id} post={post} index={index} />
              ))}
            </div>
          )}

          {hasMore && (
            <button
              type="button"
              onClick={() =>
                setVisibleCount((count) => count + ITEMS_PER_PAGE)
              }
              className={`${mono} mx-auto mt-8 block border-2 border-[#1b1b1b] bg-[#fffdf7] px-5 py-2 shadow-[2px_2px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
            >
              LOAD MORE ARTICLES [↙]
            </button>
          )}
        </section>

        <div
          className={`${border} mt-14 flex flex-col gap-4 bg-[#1b1b1b] p-5 text-[#faf6ee] shadow-[4px_4px_0_#f16b5e] sm:flex-row sm:items-center sm:justify-between`}
        >
          <div className="flex flex-col gap-2">
            <p className={`${mono} text-[#f16b5e]`}>
              RUNNABLE CODE // OPEN SCHEMATICS
            </p>
            <p className="font-serif text-xl font-bold">
              Looking for the builds behind the notes?
            </p>
          </div>
          <Link
            href="/projects"
            className={`${mono} inline-flex w-fit items-center gap-2 border-2 border-[#faf6ee] px-4 py-2 text-[#faf6ee] transition-colors hover:bg-[#faf6ee] hover:text-[#1b1b1b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
          >
            EXPLORE ALL PROJECTS
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </div>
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
      <p
        className={`font-serif text-2xl font-bold tracking-[-.02em] break-words ${color}`}
        style={{ marginTop: "4px", marginBottom: 0 }}
      >
        {value}
      </p>
    </div>
  );
}

function DispatchBlueprint({ total }: { total: number }) {
  return (
    <div
      className={`${border} flex h-full flex-col bg-[#fffdf7] p-4 shadow-[4px_4px_0_#1b1b1b]`}
    >
      <div
        className={`${mono} flex items-center justify-between gap-3 border-b-2 border-[#1b1b1b] pb-3`}
      >
        <span className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#f16b5e]" />
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#fffdf7]" />
          <span className="size-2 rounded-full border border-[#1b1b1b] bg-[#006c49]" />
        </span>
        <span className="truncate text-[#58413f]">
          FIG. 03 // DISPATCH_BLUEPRINT
        </span>
      </div>
      <div className="relative flex min-h-[250px] flex-1 items-center justify-center overflow-hidden bg-[#73b8ff] p-8">
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(#1b1b1b_1px,transparent_1px),linear-gradient(90deg,#1b1b1b_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative w-full max-w-xs">
          <div className="border-2 border-[#1b1b1b] bg-[#fffdf7] p-4 shadow-[3px_3px_0_#1b1b1b]">
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#1b1b1b] pb-2">
              <span className="h-2 w-2/3 bg-[#1b1b1b]" />
              <span className="size-2 rounded-full bg-[#f16b5e]" />
            </div>
            <div className="mt-3 flex flex-col gap-1.5">
              <span className="block h-1.5 w-full bg-[#d8d2c7]" />
              <span className="block h-1.5 w-11/12 bg-[#d8d2c7]" />
              <span className="block h-1.5 w-4/5 bg-[#d8d2c7]" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1.5">
              <span className="h-8 border-2 border-[#1b1b1b] bg-[#f16b5e]" />
              <span className="h-8 border-2 border-[#1b1b1b] bg-[#73b8ff]" />
              <span className="h-8 border-2 border-[#1b1b1b] bg-[#faf6ee]" />
            </div>
          </div>
        </div>
      </div>
      <div
        className={`${mono} mt-4 flex items-center justify-between gap-2 border border-[#1b1b1b] bg-[#faf6ee] px-2 py-2 text-[9px]`}
      >
        <span className="truncate">
          {`ENTRIES: ${String(total).padStart(2, "0")} // INDEX LOCKED`}
        </span>
        <span className="shrink-0 text-[#8b716e]">v1.6</span>
      </div>
    </div>
  );
}

function FeaturedDispatch({ post, index }: { post: BlogPost; index: number }) {
  const thumbnail = resolveThumbnail(post.thumbnail, DEFAULT_BLOG_THUMBNAIL);
  const published = dateFormatter.format(new Date(post.publishedAt));

  return (
    <section className="mt-8">
      <article
        className={`${border} flex flex-col bg-[#fffdf7] p-[2px] shadow-[4px_4px_0_#1b1b1b]`}
      >
        <div className="flex flex-wrap items-center justify-between gap-y-1 border-b-2 border-[#1b1b1b] bg-[#faf6ee] px-4 pb-[10px] pt-2">
          <div className="flex flex-wrap items-center gap-1">
            <span
              className={`${mono} bg-[#f16b5e] px-1.5 py-0.5 text-[#630004]`}
            >
              FEATURED DISPATCH
            </span>
            <span className={`${mono} text-[#58413f]`}>
              {`// READ_TIME: ${post.readTime.toUpperCase()}`}
            </span>
          </div>
          <span className={`${mono} flex items-center gap-1 text-[#006c49]`}>
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#006c49]"
            />
            {`PUBLISHED ${published}`}
          </span>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="flex min-w-0 flex-col justify-between gap-8 border-b-2 border-[#1b1b1b] px-6 py-6 lg:col-span-6 lg:border-b-0 lg:border-r-2 lg:px-10 lg:py-10">
            <div className="flex flex-col gap-3">
              <span
                className={`${mono} inline-block w-fit border border-[#1b1b1b] bg-[#73b8ff] px-2 py-0.5 text-[#004878]`}
              >
                {post.category}
              </span>
              <h2 className="uppercase" style={featuredTitleStyle}>
                {post.title}
              </h2>
              <p className="text-[15px] leading-6 text-[#58413f]">
                {post.excerpt}
              </p>
            </div>

            <div className="border-t border-[#e8e0d3] pt-[17px]">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 border-2 border-[#1b1b1b] bg-[#f16b5e] px-[18px] py-3 font-space text-[14px] font-bold uppercase text-[#fffdf7] shadow-[3px_3px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  READ DISPATCH
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
                <span className={`${mono} text-[#8b716e]`}>
                  {`INDEX #${String(index).padStart(3, "0")}`}
                </span>
              </div>
            </div>
          </div>

          <div className="min-w-0 bg-[#1b1b1b] p-3 lg:col-span-6">
            <div
              className={`${mono} flex min-w-0 items-center justify-between gap-2 border-b border-[#333] pb-[5px] text-[#dcd9d9]`}
            >
              <span className="min-w-0 truncate">
                {`DISPATCH_PREVIEW // ${post.slug.replace(/-/g, "_").toUpperCase()}`}
              </span>
              <span className="shrink-0 text-[#006c49]">COMPILED</span>
            </div>
            <div className="mt-2 border border-[#1b1b1b] bg-[#fffdf7] p-[9px]">
              <div className="relative aspect-[16/9] overflow-hidden border border-[#1b1b1b] bg-[#faf6ee]">
                <img
                  src={optimizeCloudinaryUrl(thumbnail, 1200)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover"
                />
              </div>
              <div
                className={`${mono} mt-2 flex min-w-0 items-center justify-between gap-2 border-t border-[#1b1b1b] pt-[5px] text-[9px] text-[#58413f]`}
              >
                <span className="min-w-0 truncate">
                  {`TOPIC: ${post.category.toUpperCase()}`}
                </span>
                <span className="shrink-0 text-[#006c49]">PARSED</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}

function BlogCard({ post, index }: { post: BlogPost; index: number }) {
  const thumbnail = resolveThumbnail(post.thumbnail, DEFAULT_BLOG_THUMBNAIL);
  const published = dateFormatter.format(new Date(post.publishedAt));

  return (
    <article
      className={`${border} flex h-full min-w-0 bg-[#fffdf7] p-[2px] shadow-[3px_3px_0_#1b1b1b]`}
    >
      <Link
        href={`/blog/${post.slug}`}
        aria-label={`Read dispatch: ${post.title}`}
        className="group flex h-full w-full min-w-0 flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <div className="border-b-2 border-[#1b1b1b] bg-[#1b1b1b] px-4 pb-[18px] pt-4">
          <div className="flex min-w-0 items-center justify-between gap-3 border-b border-[#333] pb-[5px]">
            <span className={`${mono} min-w-0 truncate text-[#dcd9d9]`}>
              {`DISPATCH // ${post.slug.replace(/-/g, "_").toUpperCase()}`}
            </span>
            <span className={`${mono} shrink-0 text-[#8b716e]`}>
              {`FIG.${String(index + 1).padStart(2, "0")}`}
            </span>
          </div>

          <div className="mt-2 border border-[#1b1b1b] bg-[#fffdf7] p-[9px]">
            <div className="relative aspect-[16/9] overflow-hidden border border-[#1b1b1b] bg-[#faf6ee]">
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
              <span className="min-w-0 truncate">{`DATE: ${published}`}</span>
              <span className="shrink-0 text-[#006c49]">
                {post.readTime.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="flex flex-col gap-2 pb-4">
            <div className="flex items-center justify-between gap-3">
              <span
                className={`${mono} bg-[#73b8ff] px-2 py-0.5 text-[10px] tracking-[1px] text-[#004878]`}
              >
                {post.category}
              </span>
              <span className={`${mono} shrink-0 text-[#8b716e]`}>
                {`LOG_${String(index + 1).padStart(2, "0")}`}
              </span>
            </div>
            <h3 className="uppercase" style={cardTitleStyle}>
              {post.title}
            </h3>
            <p className="line-clamp-3 text-[15px] leading-6 text-[#58413f]">
              {post.excerpt}
            </p>
          </div>

          <div
            className={`${mono} flex items-center justify-between gap-2 border-t border-[#e8e0d3] pt-3 text-[#8b716e]`}
          >
            <span className="truncate">{post.readTime.toUpperCase()}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 text-[#1b1b1b]"
            />
          </div>
        </div>
      </Link>
    </article>
  );
}

function EmptyState({
  search,
  category,
  onClear,
}: {
  search: string;
  category: Category;
  onClear: () => void;
}) {
  const categoryLabel =
    categories.find((item) => item.value === category)?.label ?? "ALL";
  const query = search.trim();
  const message = query
    ? `No dispatches match "${query}"${
        category === "all" ? "" : ` in ${categoryLabel.toLowerCase()}`
      }.`
    : category === "all"
      ? "The archive is empty. New dispatches will appear here once published."
      : `No dispatches are filed under ${categoryLabel.toLowerCase()} yet.`;

  return (
    <div
      role="status"
      className={`${border} flex flex-col items-center gap-3 bg-[#fffdf7] p-10 text-center shadow-[3px_3px_0_#1b1b1b]`}
    >
      <span className={`${mono} bg-[#1b1b1b] px-2 py-1 text-[#faf6ee]`}>
        NO RESULTS
      </span>
      <p className="font-serif text-2xl font-bold">
        Nothing matches that query.
      </p>
      <p className="max-w-md text-sm leading-6 text-[#58413f]">{message}</p>
      <button
        type="button"
        onClick={onClear}
        className={`${mono} border-2 border-[#1b1b1b] bg-[#f16b5e] px-3 py-2 text-[#630004] shadow-[2px_2px_0_#1b1b1b] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
      >
        RESET ARCHIVE
      </button>
    </div>
  );
}
