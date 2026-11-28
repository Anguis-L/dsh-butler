import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { callTool } from "../src/tools/index.js";

test("quarantine_files confirm moves files into _quarantine", async function () {
  const d = mkdtempSync(join(tmpdir(), "steward-q-"));
  writeFileSync(join(d, "photo.png"), "x");
  writeFileSync(join(d, "note.txt"), "y");
  const out = await callTool("butler_quarantine_files", { dir: d, confirm: true });
  assert.equal(out.mode, "executed");
  assert.equal(out.movedCount, 2);
  assert.ok(existsSync(join(d, "_quarantine")));
  assert.ok(!existsSync(join(d, "photo.png")));
  assert.ok(!existsSync(join(d, "note.txt")));
  rmSync(d, { recursive: true, force: true });
});

test("quarantine_files refuses system dir", async function () {
  const out = await callTool("butler_quarantine_files", { dir: "C:/Windows", confirm: true });
  assert.equal(out.mode, "refused");
});
