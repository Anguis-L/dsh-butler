import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fsp from "node:fs/promises";
import path from "node:path";

const pexec = promisify(execFile);
const BS = String.fromCharCode(92);

function regKey(parts) { return parts.join(BS); }

async function reg(args) {
  const r = await pexec("reg", args, { timeout: 8000, maxBuffer: 8 * 1024 * 1024 });
  return String(r.stdout);
}

export async function startup_items() {
  const items = [];
  if (process.platform !== "win32") {
    try {
      const f = path.join(process.env.HOME || "", ".config", "autostart");
      const es = await fsp.readdir(f);
      return { platform: process.platform, count: es.length, items: es.map(function (n) { return { scope: "autostart", name: n }; }) };
    } catch (e) {
      return { platform: process.platform, count: 0, items: [] };
    }
  }
  const run = ["Software", "Microsoft", "Windows", "CurrentVersion", "Run"];
  const keys = [
    ["HKCU", regKey(run)],
    ["HKLM", regKey(run)],
    ["HKLM", regKey(["Software", "WOW6432Node", "Microsoft", "Windows", "CurrentVersion", "Run"])],
  ];
  for (const pair of keys) {
    try {
      const text = await reg(["query", pair[0] + BS + pair[1]]);
      for (const line of text.split("\n")) {
        const t = line.trim();
        if (!t || t.toLowerCase().indexOf("hkey") === 0) continue;
        const parts = t.split("    ");
        if (parts.length >= 3) {
          items.push({ scope: pair[0], name: parts[0].trim(), type: parts[1].trim(), command: parts.slice(2).join("    ").trim() });
        }
      }
    } catch (e) {}
  }
  try {
    const f = path.join(process.env.APPDATA || "", "Microsoft", "Windows", "Start Menu", "Programs", "Startup");
    const es = await fsp.readdir(f);
    for (const n of es) items.push({ scope: "startup-folder", name: n, command: path.join(f, n) });
  } catch (e) {}
  return { platform: "win32", count: items.length, items: items.slice(0, 120) };
}

export async function event_errors(args) {
  const limit = Math.max(1, Math.min(50, Number(args && args.limit) || 15));
  if (process.platform !== "win32") return { platform: process.platform, note: "event log tool is Windows-only", events: [] };
  try {
    const q = "*[System[(Level=1 or Level=2)]]";
    const r = await pexec("wevtutil", ["qe", "System", "/c:" + String(limit), "/rd:true", "/f:text", "/q:" + q], { timeout: 12000, maxBuffer: 8 * 1024 * 1024 });
    const blocks = String(r.stdout).split("Event[").slice(1).map(function (s) { return "Event[" + s; });
    return {
      platform: "win32",
      count: blocks.length,
      events: blocks.slice(0, limit).map(function (b) {
        return b.split("\n").filter(function (l) { return l.trim(); }).slice(0, 12).join(" | ");
      }),
    };
  } catch (e) {
    return { error: String((e && e.message) || e), events: [] };
  }
}

export async function installed_software() {
  if (process.platform !== "win32") return { platform: process.platform, note: "installed software tool is Windows-only", count: 0, items: [] };
  const uninstall = ["Software", "Microsoft", "Windows", "CurrentVersion", "Uninstall"];
  const keys = [
    ["HKLM", regKey(uninstall)],
    ["HKLM", regKey(["Software", "WOW6432Node", "Microsoft", "Windows", "CurrentVersion", "Uninstall"])],
    ["HKCU", regKey(uninstall)],
  ];
  const names = {};
  for (const pair of keys) {
    try {
      const out = await reg(["query", pair[0] + BS + pair[1], "/s", "/v", "DisplayName"]);
      for (const line of out.split("\n")) {
        const t = line.trim();
        if (t.indexOf("DisplayName") < 0) continue;
        const parts = t.split("    ");
        const val = (parts[parts.length - 1] || "").trim();
        if (val && val !== "DisplayName" && val.indexOf("REG_") !== 0) names[val] = true;
      }
    } catch (e) {}
  }
  const list = Object.keys(names).sort();
  return { platform: "win32", count: list.length, items: list };
}
