import assert from "node:assert/strict";
import { buildBlogSearchText, normalizeBlogSearchText } from "../src/lib/blog-search";

const htmlText = buildBlogSearchText(
  "<p>Reliable database systems need clear boundaries.</p>",
  "html",
);
assert.match(htmlText, /reliable database systems/);
assert.doesNotMatch(htmlText, /<p>/);

const markdownText = buildBlogSearchText(
  "## Database notes\n\nUse **reliable** storage and `query` carefully.",
  "markdown",
);
assert.match(markdownText, /database notes/);
assert.match(markdownText, /reliable storage/);
assert.doesNotMatch(markdownText, /<|>|\*\*|`/);

assert.equal(
  normalizeBlogSearchText("  Café, DATABASE!  "),
  "cafe database",
);
assert.equal(
  normalizeBlogSearchText("database"),
  normalizeBlogSearchText("DATABASE"),
);

console.log("blog search checks passed");
