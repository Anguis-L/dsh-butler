import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_DIR = path.resolve(HERE, "../../skills");
let cache = null;

function stripQuotes(v) {
  let s = String(v).trim();
  if (s.length >= 2) {
    const first = s.charAt(0);
    const last = s.charAt(s.length - 1);
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) s = s.slice(1, -1);
  }
  return s;
}

function parseValue(raw) {
  const s = String(raw).trim();
  if (s.charAt(0) === "[" && s.charAt(s.length - 1) === "]") {
    try { return JSON.parse(s); } catch (e) {}
    const inner = s.slice(1, -1).split(",");
    const arr = [];
    for (const part of inner) {
      const t = stripQuotes(part);
      if (t) arr.push(t);
    }
    return arr;
  }
  return stripQuotes(s);
}

function parseFrontmatter(text) {
  const lines = String(text).split("\n");
  if (!lines.length || lines[0].trim() !== "---") return { data: {}, body: text };
  const data = {};
  let i = 1;
  for (; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "---") { i = i + 1; break; }
    const trimmed = line.trim();
    if (!trimmed || trimmed.charAt(0) === "#") continue;
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const k = line.slice(0, idx).trim();
    if (!k) continue;
    data[k] = parseValue(line.slice(idx + 1));
  }
  return { data: data, body: lines.slice(i).join("\n") };
}

export async function loadSkills() {
  if (cache) return cache;
  let entries = [];
  try { entries = await fsp.readdir(SKILLS_DIR, { withFileTypes: true }); } catch (e) { return (cache = []); }
  const skills = [];
  for (const ent of entries) {
    if (!ent.isDirectory()) continue;
    const p = path.join(SKILLS_DIR, ent.name, "SKILL.md");
    try {
      const text = await fsp.readFile(p, "utf8");
      const parsed = parseFrontmatter(text);
      const d = parsed.data;
      skills.push({
        id: d.name || ent.name,
        dir: ent.name,
        description: d.description || "",
        version: d.version || "",
        tags: Array.isArray(d.tags) ? d.tags : (d.tags ? [String(d.tags)] : []),
        requiredTools: Array.isArray(d.required_tools) ? d.required_tools : (d.required_tools ? [String(d.required_tools)] : []),
        triggers: Array.isArray(d.triggers) ? d.triggers : (d.triggers ? [String(d.triggers)] : []),
        path: p,
      });
    } catch (e) {}
  }
  return (cache = skills);
}
