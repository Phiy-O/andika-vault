import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync("components/blog/BlogContent.tsx", "utf8");

assert.match(source, /<select[\s\S]*aria-label="Sort articles"/);
assert.match(source, /<option value="newest">NEWEST<\/option>/);
assert.match(source, /<option value="oldest">OLDEST<\/option>/);
assert.match(
  source,
  /<option value="best" disabled>[\s\S]*BEST \/\/ COMING SOON[\s\S]*<\/option>/,
);
assert.match(source, /<select[\s\S]*onChange=\{\(event\) =>/);

console.log("blog sort control checks passed");
