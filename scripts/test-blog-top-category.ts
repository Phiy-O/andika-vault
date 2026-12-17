import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getTopBlogCategory } from "../src/lib/blog-categories";

assert.deepEqual(
  getTopBlogCategory({ technology: 2, "hobbies & entertainment": 5 }),
  { label: "HOBBIES & ENTERTAINMENT", count: 5 },
  "highest post count wins",
);

assert.equal(
  getTopBlogCategory({ "productivity & education": 3, technology: 3 })?.label,
  "TECHNOLOGY",
  "ties prefer the fixed category order",
);

assert.deepEqual(
  getTopBlogCategory({ technology: 1, "game design": 4 }),
  { label: "GAME DESIGN", count: 4 },
  "unknown categories still win and render uppercased",
);

assert.equal(
  getTopBlogCategory({}),
  null,
  "an empty archive has no top category",
);

assert.equal(
  getTopBlogCategory({ technology: 0 }),
  null,
  "zero-count categories are ignored",
);

assert.equal(
  getTopBlogCategory({ zebra: 2, "éclair": 2 })?.label,
  "ZEBRA",
  "alphabetical tie-break uses code-point order, not the runtime locale",
);

const blogContent = readFileSync("components/blog/BlogContent.tsx", "utf8");

assert.match(
  blogContent,
  /text-2xl font-bold tracking-\[-\.02em\] break-words/,
  "top category value must break long single words instead of overflowing the card",
);

console.log("blog top category tests passed");
