import test from "node:test";
import assert from "node:assert/strict";
import { mb, gb } from "../src/lib/format.js";

test("format helpers", function () {
  assert.equal(gb(1073741824), 1);
  assert.equal(mb(1048576), 1);
  assert.equal(gb(0), 0);
  assert.equal(mb(undefined), 0);
});
