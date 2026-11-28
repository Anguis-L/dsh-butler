import test from "node:test";
import assert from "node:assert/strict";
import { name, inject, apply } from "../index.js";

test("plugin metadata", function () {
  assert.equal(name, "butler");
  assert.deepEqual(inject, ["tools"]);
});

test("apply registers all butler tools and executes one", async function () {
  const registered = [];
  const ctx = { tools: { register: function (t) { registered.push(t); return t; } } };
  apply(ctx);
  assert.equal(registered.length, 9);
  const info = registered.find(function (t) { return t.name === "butler_system_info"; });
  assert.ok(info);
  assert.equal(typeof info.parameters, "object");
  const out = await info.execute({});
  assert.ok(out && (out.platform || out.error));
});
