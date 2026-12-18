import assert from "node:assert/strict";
import { sortBlogPosts, type BlogSort } from "../src/lib/blog-sort";

type Post = {
  id: string;
  publishedAt: Date;
  sortOrder: number;
};

const posts: Post[] = [
  { id: "old", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "new", publishedAt: new Date("2026-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "middle", publishedAt: new Date("2025-01-01T00:00:00Z"), sortOrder: 0 },
];

const newest = sortBlogPosts(posts, "newest");
assert.deepEqual(newest.map((post) => post.id), ["new", "middle", "old"]);

const oldest = sortBlogPosts(posts, "oldest");
assert.deepEqual(oldest.map((post) => post.id), ["old", "middle", "new"]);

const curated: Post[] = [
  { id: "third", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 2 },
  { id: "first", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "second", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 1 },
];
assert.deepEqual(
  sortBlogPosts(curated, "best").map((post) => post.id),
  ["first", "second", "third"],
  "best ranks by sort order first",
);

const tiedOrder: Post[] = [
  { id: "older", publishedAt: new Date("2024-01-01T00:00:00Z"), sortOrder: 0 },
  { id: "newer", publishedAt: new Date("2026-01-01T00:00:00Z"), sortOrder: 0 },
];
assert.deepEqual(
  sortBlogPosts(tiedOrder, "best").map((post) => post.id),
  ["newer", "older"],
  "best falls back to newest within the same sort order",
);

assert.deepEqual(posts.map((post) => post.id), ["old", "new", "middle"]);

const sortModes: BlogSort[] = ["newest", "oldest", "best"];
assert.equal(sortModes.length, 3);

console.log("blog sort checks passed");
