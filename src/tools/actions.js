import fsp from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { mb, humanSize } from "../lib/format.js";

export async function find_large_files(args) {
  const root = args && args.root;
  if (!root) throw new Error("root is required");
  const abs = path.resolve(String(root));
  const st = await fsp.stat(abs).catch(function () { return null; });
  if (!st || !st.isDirectory()) throw new Error("Not a directory: " + abs);
  const limit = Math.max(1, Math.min(100, Number(args && args.limit) || 20));
  const maxDepth = Math.max(1, Math.min(8, Number(args && args.maxDepth) || 5));
  const found = [];
  async function walk(dir, depth) {
    if (depth > maxDepth) return;
    let es;
    try { es = await fsp.readdir(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of es) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name === "node_modules" || e.name === ".git") continue;
        await walk(p, depth + 1);
      } else if (e.isFile()) {
        try { const s = await fsp.stat(p); found.push({ path: p, bytes: s.size }); } catch (e2) {}
      }
    }
  }
  await walk(abs, 0);
  found.sort(function (a, b) { return b.bytes - a.bytes; });
  const top = found.slice(0, limit).map(function (f) { return { path: f.path, bytes: f.bytes, mb: mb(f.bytes), human: humanSize(f.bytes) }; });
  return { root: abs, scanned: found.length, top: top };
}

export async function open_path(args) {
  const target = args && args.target;
  if (!target) throw new Error("target is required");
  const abs = path.resolve(String(target));
  const st = await fsp.stat(abs).catch(function () { return null; });
  if (!st) throw new Error("Path not found: " + abs);
  if (args.confirm !== true) {
    return {
      mode: "plan",
      action: "open",
      target: abs,
      note: "Would open this path in the OS file manager. Re-call with confirm:true to open it, and only with the user's explicit intent.",
    };
  }
  const cmd = process.platform === "win32" ? "explorer" : (process.platform === "darwin" ? "open" : "xdg-open");
  await new Promise(function (resolve) {
    execFile(cmd, [abs], { timeout: 5000 }, function () { resolve(true); });
  });
  return { mode: "executed", action: "open", target: abs };
}
