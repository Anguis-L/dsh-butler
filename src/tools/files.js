import fsp from "node:fs/promises";
import path from "node:path";

function matchGlob(name, pat) {
  const s = name.toLowerCase();
  const p = pat.toLowerCase();
  const n = s.length;
  const m = p.length;
  const dp = [];
  for (let i = 0; i <= n; i++) {
    const row = [];
    for (let j = 0; j <= m; j++) row.push(false);
    dp.push(row);
  }
  dp[0][0] = true;
  for (let j = 1; j <= m; j++) {
    if (p[j - 1] === "*") dp[0][j] = dp[0][j - 1];
  }
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const pc = p[j - 1];
      if (pc === "*") dp[i][j] = dp[i - 1][j] || dp[i][j - 1];
      else if (pc === "?" || pc === s[i - 1]) dp[i][j] = dp[i - 1][j - 1];
    }
  }
  return dp[n][m];
}

const CATEGORIES = {
  Images: [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".svg", ".heic"],
  Documents: [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".md", ".rtf", ".csv"],
  Archives: [".zip", ".rar", ".7z", ".tar", ".gz", ".bz2"],
  Code: [".js", ".ts", ".py", ".java", ".c", ".cpp", ".go", ".rs", ".html", ".css", ".json", ".yml", ".yaml", ".sh"],
  Audio: [".mp3", ".wav", ".flac", ".aac", ".ogg", ".m4a"],
  Video: [".mp4", ".mkv", ".mov", ".avi", ".wmv", ".flv", ".webm"],
};

export async function find_files(args) {
  const root = args && args.root;
  if (!root) throw new Error("root is required");
  const abs = path.resolve(String(root));
  const st = await fsp.stat(abs).catch(function () { return null; });
  if (!st || !st.isDirectory()) throw new Error("Not a directory: " + abs);
  const pattern = (args && args.pattern) || "*";
  const maxResults = Math.max(1, Math.min(1000, Number(args && args.maxResults) || 100));
  const maxDepth = 10;
  const files = [];
  let scanned = 0;
  async function walk(dir, depth) {
    if (files.length >= maxResults || depth > maxDepth) return;
    let entries;
    try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const ent of entries) {
      if (files.length >= maxResults) return;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === "node_modules" || ent.name === ".git") continue;
        await walk(full, depth + 1);
      } else if (ent.isFile()) {
        scanned = scanned + 1;
        if (matchGlob(ent.name, pattern)) {
          try {
            const s = await fsp.stat(full);
            files.push({ path: full, sizeBytes: s.size, mtime: new Date(s.mtimeMs).toISOString() });
          } catch (e) {}
        }
      }
    }
  }
  await walk(abs, 0);
  return { root: abs, pattern: pattern, scannedFiles: scanned, returned: files.length, truncated: files.length >= maxResults, files: files };
}

export async function organize_plan(args) {
  const dir = args && args.dir;
  if (!dir) throw new Error("dir is required");
  const abs = path.resolve(String(dir));
  const st = await fsp.stat(abs).catch(function () { return null; });
  if (!st || !st.isDirectory()) throw new Error("Not a directory: " + abs);
  const entries = await fsp.readdir(abs, { withFileTypes: true });
  const moves = [];
  let skippedDirectories = 0;
  for (const ent of entries) {
    if (ent.isDirectory()) { skippedDirectories = skippedDirectories + 1; continue; }
    if (!ent.isFile()) continue;
    if (ent.name.charAt(0) === ".") continue;
    const ext = path.extname(ent.name).toLowerCase();
    let category = "Other";
    for (const key of Object.keys(CATEGORIES)) {
      if (CATEGORIES[key].indexOf(ext) >= 0) { category = key; break; }
    }
    moves.push({ from: ent.name, toDir: category, to: path.join(category, ent.name) });
  }
  const summary = {};
  for (const mv of moves) summary[mv.toDir] = (summary[mv.toDir] || 0) + 1;
  return {
    mode: "dry-run",
    directory: abs,
    note: "PLAN ONLY: no files were moved. Obtain explicit user approval, then apply moves with reversible steps.",
    categories: Object.keys(CATEGORIES).concat("Other"),
    skippedDirectories: skippedDirectories,
    summary: summary,
    moves: moves,
  };
}
