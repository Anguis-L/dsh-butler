import test from "node:test";
import assert from "node:assert/strict";
import { mb, gb, humanSize } from "../src/lib/format.js";

test("format helpers", function () {
  assert.equal(gb(1073741824), 1);
  assert.equal(mb(1048576), 1);
  assert.equal(mb(31108), 0.03);
  assert.equal(gb(0), 0);
  assert.equal(mb(undefined), 0);
  assert.equal(humanSize(1536), "1.5 KB");
  assert.equal(humanSize(1073741824), "1 GB");
  assert.equal(humanSize(512), "512 B");
});
