import fsp from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";

function runDetached(cmd, args) {
  return new Promise(function (resolve) {
    try {
      const child = execFile(cmd, args, { timeout: 5000, windowsHide: true }, function () { resolve(true); });
      if (child && typeof child.unref === "function") child.unref();
    } catch (e) { resolve(false); }
  });
}

export async function open_url(args) {
  const url = args && args.url;
  if (!url) throw new Error("url is required");
  const s = String(url);
  if (!(s.indexOf("http://") === 0 || s.indexOf("https://") === 0)) throw new Error("url must start with http:// or https://");
  if (args.confirm !== true) return { mode: "plan", action: "open_url", url: s, note: "Pass confirm:true to open this URL in the default browser." };
  const cmd = process.platform === "win32" ? "cmd" : (process.platform === "darwin" ? "open" : "xdg-open");
  const cmdArgs = process.platform === "win32" ? ["/c", "start", "", s] : [s];
  await runDetached(cmd, cmdArgs);
  return { mode: "executed", action: "open_url", url: s };
}

export async function open_app(args) {
  const target = args && args.target;
  if (!target) throw new Error("target is required");
  const abs = path.resolve(String(target));
  const st = await fsp.stat(abs).catch(function () { return null; });
  if (!st) throw new Error("Path not found: " + abs);
  if (args.confirm !== true) return { mode: "plan", action: "open_app", target: abs, note: "Pass confirm:true to launch this application." };
  await runDetached(abs, []);
  return { mode: "executed", action: "open_app", target: abs };
}

const CRITICAL = ["system", "system idle process", "csrss.exe", "wininit.exe", "winlogon.exe", "services.exe", "lsass.exe", "smss.exe", "svchost.exe"];

export async function kill_process(args) {
  const pid = args && args.pid;
  const name = args && args.name;
  if (pid === undefined && !name) throw new Error("pid or name is required");
  const lname = name ? String(name).toLowerCase() : "";
  if (lname && CRITICAL.indexOf(lname) >= 0) return { mode: "refused", reason: "Refusing to kill a critical system process: " + name };
  if (typeof pid === "number" && pid > 0 && pid <= 4) return { mode: "refused", reason: "Refusing to kill a reserved system PID." };
  if (args.confirm !== true) return { mode: "plan", action: "kill_process", pid: pid || null, name: name || null, note: "Pass confirm:true to terminate this process." };
  let cmd, cmdArgs;
  if (process.platform === "win32") { cmd = "taskkill"; cmdArgs = pid ? ["/PID", String(pid), "/F"] : ["/IM", String(name), "/F"]; }
  else { cmd = pid ? "kill" : "pkill"; cmdArgs = pid ? ["-9", String(pid)] : ["-9", String(name)]; }
  await runDetached(cmd, cmdArgs);
  return { mode: "executed", action: "kill_process", pid: pid || null, name: name || null };
}

const CATEGORIES = {
  Images: [".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".svg", ".heic"],
  Documents: [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".md", ".rtf", ".csv"],
  Archives: [".zip", ".rar", ".7z", ".tar", ".gz", ".bz2"],
  Code: [".js", ".ts", ".py", ".java", ".c", ".cpp", ".go", ".rs", ".html", ".css", ".json", ".yml", ".yaml", ".sh"],
  Audio: [".mp3", ".wav", ".flac", ".aac", ".ogg", ".m4a"],
  Video: [".mp4", ".mkv", ".mov", ".avi", ".wmv", ".flv", ".webm"],
};

function isForbiddenDir(abs) {
  const norm = String(abs).split(path.sep).join("/");
  const segs = norm.split("/").filter(Boolean).map(function (s) { return s.toLowerCase(); });
  const bad = ["windows", "program files", "program files (x86)", "system32", "programdata", "system"];
  for (const s of segs) { if (bad.indexOf(s) >= 0) return true; }
  return false;
}

export async function quarantine_files(args) {
  const dir = args && args.dir;
  if (!dir) throw new Error("dir is required");
  const abs = path.resolve(String(dir));
  if (isForbiddenDir(abs)) return { mode: "refused", reason: "Refusing to touch a system directory: " + abs };
  const st = await fsp.stat(abs).catch(function () { return null; });
  if (!st || !st.isDirectory()) throw new Error("Not a directory: " + abs);
  const entries = await fsp.readdir(abs, { withFileTypes: true });
  const plan = [];
  for (const e of entries) {
    if (!e.isFile()) continue;
    if (e.name.charAt(0) === ".") continue;
    const ext = path.extname(e.name).toLowerCase();
    let category = "Other";
    for (const k of Object.keys(CATEGORIES)) { if (CATEGORIES[k].indexOf(ext) >= 0) { category = k; break; } }
    plan.push({ name: e.name, category: category });
  }
  if (args.confirm !== true) return { mode: "plan", action: "quarantine_files", directory: abs, count: plan.length, note: "Pass confirm:true to move these files into a reversible _quarantine folder. Nothing is deleted.", plan: plan };
  const stamp = new Date().toISOString().split("T")[0] + "-" + String(Date.now());
  const base = path.join(abs, "_quarantine", stamp);
  const moved = [];
  for (const item of plan) {
    const destDir = path.join(base, item.category);
    await fsp.mkdir(destDir, { recursive: true }).catch(function () {});
    const from = path.join(abs, item.name);
    const to = path.join(destDir, item.name);
    try { await fsp.rename(from, to); moved.push({ name: item.name, category: item.category, to: to }); } catch (e) {}
  }
  return { mode: "executed", action: "quarantine_files", directory: abs, movedCount: moved.length, quarantineDir: base, moved: moved.slice(0, 200) };
}
