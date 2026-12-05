import assert from "node:assert/strict";
import { sortBlogPosts, type BlogSort } from "../src/lib/blog-sort";

type Post = {
  id: string;
  publishedAt: Date;
};

const posts: Post[] = [
  { id: "old", publishedAt: new Date("2024-01-01T00:00:00Z") },
  { id: "new", publishedAt: new Date("2026-01-01T00:00:00Z") },
  { id: "middle", publishedAt: new Date("2025-01-01T00:00:00Z") },
];

const newest = sortBlogPosts(posts, "newest");
assert.deepEqual(newest.map((post) => post.id), ["new", "middle", "old"]);

const oldest = sortBlogPosts(posts, "oldest");
assert.deepEqual(oldest.map((post) => post.id), ["old", "middle", "new"]);

assert.deepEqual(posts.map((post) => post.id), ["old", "new", "middle"]);

const sortModes: BlogSort[] = ["newest", "oldest"];
assert.equal(sortModes.length, 2);

console.log("blog sort checks passed");
