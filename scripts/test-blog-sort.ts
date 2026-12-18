import assert from "node:assert/strict";
import { sortBlogPosts, type BlogSort } from "../src/lib/blog-sort";

type Post = {
  id: string;
  slug: string;
  publishedAt: Date;
  sortOrder: number;
};

const posts: Post[] = [
  { id: "old", slug: "old", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "new", slug: "new", publishedAt: new Date("2026-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "middle", slug: "middle", publishedAt: new Date("2025-01-01T00:00:00Z"), sortOrder: 0 },
];

const newest = sortBlogPosts(posts, "newest");
assert.deepEqual(newest.map((post) => post.id), ["new", "middle", "old"]);

const oldest = sortBlogPosts(posts, "oldest");
assert.deepEqual(oldest.map((post) => post.id), ["old", "middle", "new"]);

const curated: Post[] = [
  { id: "third", slug: "third", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 2 },
  { id: "first", slug: "first", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "second", slug: "second", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 1 },
];
assert.deepEqual(
  sortBlogPosts(curated, "best").map((post) => post.id),
  ["first", "second", "third"],
  "best ranks by sort order first",
);

const tiedOrder: Post[] = [
  { id: "older", slug: "older", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "newer", slug: "newer", publishedAt: new Date("2026-01-01T00:00:00Z"), sortOrder: 0 },
];
assert.deepEqual(
  sortBlogPosts(tiedOrder, "best").map((post) => post.id),
  ["newer", "older"],
  "best falls back to newest within the same sort order",
);

const viewed: Post[] = [
  { id: "low", slug: "low", publishedAt: new Date("2026-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "high", slug: "high", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 5 },
  { id: "none", slug: "none", publishedAt: new Date("2025-01-01T00:00:00Z"), sortOrder: 1 },
];
assert.deepEqual(
  sortBlogPosts(viewed, "best", {
    views: { high: 40, low: 7 },
  }).map((post) => post.id),
  ["high", "low", "none"],
  "best ranks by pageviews when views are available",
);

assert.deepEqual(
  sortBlogPosts(viewed, "best", {
    views: { low: 9, none: 9 },
  }).map((post) => post.id),
  ["low", "none", "high"],
  "equal views fall back to sort order, then newest",
);

assert.deepEqual(
  sortBlogPosts(viewed, "best", { views: {} }).map((post) => post.id),
  ["low", "none", "high"],
  "missing view data falls back to sort order",
);

assert.deepEqual(posts.map((post) => post.id), ["old", "new", "middle"]);

const sortModes: BlogSort[] = ["newest", "oldest", "best"];
assert.equal(sortModes.length, 3);

console.log("blog sort checks passed");
