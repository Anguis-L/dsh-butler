import fsp from "node:fs/promises";
import path from "node:path";
import { mb, humanSize } from "../lib/format.js";

export async function dir_size(args) {
  const dir = args && args.dir;
  if (!dir) throw new Error("dir is required");
  const abs = path.resolve(String(dir));
  const st = await fsp.stat(abs).catch(function () { return null; });
  if (!st || !st.isDirectory()) throw new Error("Not a directory: " + abs);
  const maxDepth = Math.max(1, Math.min(6, Number(args && args.maxDepth) || 3));
  async function sizeOf(p, depth) {
    let s2;
    try { s2 = await fsp.stat(p); } catch (e) { return 0; }
    if (s2.isFile()) return s2.size;
    if (!s2.isDirectory() || depth > maxDepth) return 0;
    let es;
    try { es = await fsp.readdir(p, { withFileTypes: true }); } catch (e) { return 0; }
    let sum = 0;
    for (const e of es) {
      if (e.isDirectory()) sum += await sizeOf(path.join(p, e.name), depth + 1);
      else if (e.isFile()) {
        try { const s = await fsp.stat(path.join(p, e.name)); sum += s.size; } catch (e2) {}
      }
    }
    return sum;
  }
  const entries = await fsp.readdir(abs, { withFileTypes: true });
  const subs = [];
  let total = 0;
  for (const e of entries) {
    const p = path.join(abs, e.name);
    if (e.isDirectory()) { const s = await sizeOf(p, 1); subs.push({ name: e.name, bytes: s }); total += s; }
    else if (e.isFile()) { try { const s = await fsp.stat(p); total += s.size; } catch (e2) {} }
  }
  subs.sort(function (a, b) { return b.bytes - a.bytes; });
  const top = subs.slice(0, 15).map(function (s) { return { name: s.name, bytes: s.bytes, mb: mb(s.bytes), human: humanSize(s.bytes) }; });
  return { directory: abs, maxDepth: maxDepth, totalBytes: total, totalMB: mb(total), totalHuman: humanSize(total), top: top };
}
