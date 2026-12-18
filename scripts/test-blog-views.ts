import assert from "node:assert/strict";
import { mapBlogPostViews } from "../src/services/vercel-analytics";

const views = mapBlogPostViews([
  { requestPath: "/blog/foo", pageviews: 12 },
  { requestPath: "/blog/bar", pageviews: 3 },
  { requestPath: "/blog", pageviews: 40 },
  { requestPath: "/blog/foo/edit", pageviews: 1 },
  { requestPath: "/projects", pageviews: 9 },
  { requestPath: "/blog/baz/", pageviews: 2 },
  { requestPath: "/blog/qux?ref=feed", pageviews: 5 },
  { requestPath: "/blog/foo", pageviews: 4 },
]);

assert.deepEqual(
  views,
  { foo: 16, bar: 3, baz: 2, qux: 5 },
  "only exact post paths are counted, with query strings stripped and duplicates summed",
);

assert.deepEqual(
  mapBlogPostViews([{ requestPath: "/blog", pageviews: 8 }]),
  {},
  "the blog index is not a post",
);

assert.deepEqual(mapBlogPostViews([]), {}, "no rows means no views");

console.log("blog view mapping tests passed");
