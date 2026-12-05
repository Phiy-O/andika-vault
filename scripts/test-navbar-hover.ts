import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync("components/layout/Navbar.tsx", "utf8");
const classMatch = source.match(/const navLinkClasses = "([^"]+)"/);

assert.ok(classMatch, "navbar link class string must exist");
const classes = classMatch[1];

assert.match(classes, /after:absolute/, "navbar hover state must use an absolute pseudo-element");
assert.match(classes, /after:border-2/, "navbar hover state must use a rectangular border");
assert.match(classes, /after:border-\[#f16b5e\]/, "navbar rectangle must use coral accent");
assert.match(classes, /after:pointer-events-none/, "navbar pseudo-element must not intercept clicks");
assert.match(classes, /hover:after:opacity-100/, "navbar rectangle must reveal on hover");
assert.match(classes, /focus-visible:after:opacity-100/, "navbar rectangle must reveal on keyboard focus");
assert.match(classes, /after:shadow-\[3px_3px_0_#1b1b1b\]/, "navbar rectangle must have game-menu offset shadow");
assert.doesNotMatch(classes, /(?:^|\s)px-2(?:\s|$)/, "navbar links must preserve existing horizontal dimensions");
assert.match(classes, /focus-visible:!outline-none/, "navbar links must avoid duplicate focus outline");
assert.doesNotMatch(classes, /after:bg-\[#f16b5e\]/, "navbar must not use underline background treatment");

console.log("navbar hover tests passed");
