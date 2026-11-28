import test from "node:test";
import assert from "node:assert/strict";
import { name, inject, apply } from "../index.js";
import { TOOL_DEFS } from "../src/tools-defs.js";

test("plugin metadata", function () {
  assert.equal(name, "pc-steward");
  assert.deepEqual(inject, ["tools"]);
});

test("apply registers all butler tools and executes one", async function () {
  const registered = [];
  const ctx = { tools: { register: function (t) { registered.push(t); return t; } } };
  apply(ctx);
  assert.equal(registered.length, TOOL_DEFS.length);
  assert.ok(TOOL_DEFS.length >= 14);
  const info = registered.find(function (t) { return t.name === "butler_system_info"; });
  assert.ok(info);
  assert.equal(typeof info.parameters, "object");
  const out = await info.execute({});
  assert.ok(out && (out.platform || out.error));
});
