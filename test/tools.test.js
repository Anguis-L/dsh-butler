import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TOOL_DEFS } from "../src/tools-defs.js";
import { callTool } from "../src/tools/index.js";
import { classifyCommand } from "../src/lib/safety.js";

const tmp = mkdtempSync(join(tmpdir(), "steward-"));
writeFileSync(join(tmp, "a.txt"), "hello");
writeFileSync(join(tmp, "b.log"), "world");

test("every tool def is implemented (no Unknown tool)", async function () {
  const calls = {
    butler_system_info: {},
    butler_disk_usage: {},
    butler_process_top: { limit: 3 },
    butler_find_files: { root: tmp, pattern: "*" },
    butler_find_large_files: { root: tmp, limit: 3 },
    butler_organize_plan: { dir: tmp },
    butler_dir_size: { dir: tmp, maxDepth: 1 },
    butler_network_info: {},
    butler_startup_items: {},
    butler_event_errors: { limit: 1 },
    butler_installed_software: {},
    butler_health_report: { quick: true },
    butler_read_skill: { id: "disk-space-analysis" },
    butler_open_path: { target: tmp },
    butler_open_url: { url: "https://example.com" },
    butler_open_app: { target: join(tmp, "a.txt") },
    butler_kill_process: { name: "definitely-not-a-real-process.exe" },
    butler_quarantine_files: { dir: tmp },
    butler_list_skills: {},
    butler_diagnose: { symptom: "disk full" },
    butler_task_breakdown: { goal: "clean disk" },
    butler_guard_command: { command: "ls" },
  };
  for (const def of TOOL_DEFS) {
    assert.ok(Object.prototype.hasOwnProperty.call(calls, def.name), "missing test call for " + def.name);
    const out = await callTool(def.name, calls[def.name]);
    assert.ok(out !== undefined && out !== null, "tool returned nothing: " + def.name);
  }
});

test("open_path defaults to a plan (no side effect)", async function () {
  const out = await callTool("butler_open_path", { target: tmp });
  assert.equal(out.mode, "plan");
});

test("open_url defaults to a plan", async function () {
  const out = await callTool("butler_open_url", { url: "https://example.com" });
  assert.equal(out.mode, "plan");
});

test("kill_process refuses critical process even with confirm", async function () {
  const out = await callTool("butler_kill_process", { name: "lsass.exe", confirm: true });
  assert.equal(out.mode, "refused");
});

test("quarantine_files plan does not move files", async function () {
  const out = await callTool("butler_quarantine_files", { dir: tmp });
  assert.equal(out.mode, "plan");
  assert.ok(out.count >= 1);
});

test("guard classifications", function () {
  assert.equal(classifyCommand("rm -rf /").verdict, "blocked");
  assert.equal(classifyCommand("mv a b").verdict, "review");
  assert.equal(classifyCommand("ls -la").verdict, "safe");
});

test("cleanup temp", function () {
  rmSync(tmp, { recursive: true, force: true });
  assert.ok(true);
});
