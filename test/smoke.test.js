import test from "node:test";
import assert from "node:assert/strict";
import { handleMessage } from "../src/server.js";

test("initialize handshake", async function () {
  const res = await handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } });
  assert.equal(res.result.serverInfo.name, "dsh-pc-steward");
  assert.ok(res.result.capabilities.tools);
});

test("tools/list exposes butler tools", async function () {
  const res = await handleMessage({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  const names = res.result.tools.map(function (t) { return t.name; });
  assert.ok(names.indexOf("butler_system_info") >= 0);
  assert.ok(names.length >= 8);
});

test("tools/call system_info", async function () {
  const res = await handleMessage({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "butler_system_info", arguments: {} } });
  assert.equal(res.result.isError, false);
  const data = JSON.parse(res.result.content[0].text);
  assert.ok(data.platform);
});

test("guard blocks rm -rf", async function () {
  const res = await handleMessage({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "butler_guard_command", arguments: { command: "rm -rf /" } } });
  const data = JSON.parse(res.result.content[0].text);
  assert.equal(data.verdict, "blocked");
});

test("list_skills reads bundled skills", async function () {
  const res = await handleMessage({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "butler_list_skills", arguments: {} } });
  const data = JSON.parse(res.result.content[0].text);
  assert.ok(data.count >= 1);
});
