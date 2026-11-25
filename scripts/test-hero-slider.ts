import assert from "node:assert/strict";
import { advanceSlide } from "../components/home/hero-slider-utils";

assert.equal(advanceSlide(0, 3), 1, "advances to the next photo");
assert.equal(advanceSlide(1, 3), 2, "advances to the third photo");
assert.equal(advanceSlide(2, 3), 0, "wraps back to the first photo");
assert.equal(advanceSlide(4, 5), 0, "wraps at an arbitrary slide count");
assert.equal(advanceSlide(0, 1), 0, "a single photo never advances");
assert.equal(advanceSlide(0, 0), 0, "an empty photo list is safe");

console.log("hero slider advance logic: PASS");
