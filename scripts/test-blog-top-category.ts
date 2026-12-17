import assert from "node:assert/strict";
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

console.log("blog top category tests passed");
