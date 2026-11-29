import os from "node:os";
import fs from "node:fs";
import fsp from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { gb } from "../lib/format.js";

const pexec = promisify(execFile);

export async function system_info() {
  const cpus = os.cpus() || [];
  return {
    platform: os.platform(),
    release: os.release(),
    arch: os.arch(),
    hostname: os.hostname(),
    cpuModel: cpus.length ? cpus[0].model : null,
    cpuCount: cpus.length,
    totalMemBytes: os.totalmem(),
    freeMemBytes: os.freemem(),
    uptimeSeconds: Math.round(os.uptime()),
    nodeVersion: process.version,
    time: new Date().toISOString(),
  };
}

export async function disk_usage() {
  const roots = [];
  if (process.platform === "win32") {
    for (let c = 65; c <= 90; c++) {
      const p = String.fromCharCode(c) + ":/";
      try { if (fs.existsSync(p)) roots.push(p); } catch (e) {}
    }
  } else {
    roots.push("/");
  }
  const volumes = [];
  for (const root of roots) {
    try {
      const st = await fsp.statfs(root);
      const total = st.bsize * st.blocks;
      const free = st.bsize * st.bavail;
      volumes.push({
        mount: root,
        totalBytes: total,
        freeBytes: free,
        usedBytes: total - free,
        totalGB: gb(total),
        freeGB: gb(free),
        usedGB: gb(total - free),
        usedPercent: total ? Math.round((1 - free / total) * 1000) / 10 : null,
      });
    } catch (e) {
      volumes.push({ mount: root, error: String((e && e.message) || e) });
    }
  }
  return { volumes: volumes };
}

function parseCsvLine(line) {
  let s = line;
  if (s.charAt(0) === '"' && s.charAt(s.length - 1) === '"') s = s.slice(1, -1);
  return s.split('","');
}

export async function process_top(args) {
  const limit = Math.max(1, Math.min(50, Number(args && args.limit) || 10));
  const sortBy = args && args.sortBy === "cpu" ? "cpu" : "memory";
  try {
    if (process.platform === "win32") {
      const res = await pexec("tasklist", ["/FO", "CSV", "/NH"], { timeout: 8000, maxBuffer: 8 * 1024 * 1024 });
      const lines = String(res.stdout).split("\n");
      const rows = [];
      for (const raw of lines) {
        const line = raw.trim();
        if (!line || line.indexOf("INFO:") === 0) continue;
        const fields = parseCsvLine(line);
        if (fields.length < 5) continue;
        const memKB = Number(String(fields[4]).replace(/[^0-9]/g, "")) || 0;
        rows.push({ name: fields[0], pid: Number(fields[1]) || null, memKB: memKB });
      }
      rows.sort(function (a, b) { return b.memKB - a.memKB; });
      return {
        platform: "win32",
        sortBy: "memory",
        note: "tasklist does not expose CPU percent; ranking is by memory.",
        processes: rows.slice(0, limit).map(function (r) {
          return { name: r.name, pid: r.pid, memMB: Math.round((r.memKB / 1024) * 10) / 10 };
        }),
      };
    }
    const sortFlag = sortBy === "cpu" ? "-%cpu" : "-%mem";
    const res = await pexec("ps", ["-eo", "pid,comm,%cpu,%mem", "--sort=" + sortFlag], { timeout: 8000, maxBuffer: 8 * 1024 * 1024 });
    const lines = String(res.stdout).trim().split("\n").slice(1);
    const procs = [];
    for (const line of lines) {
      const parts = line.trim().split(" ").filter(Boolean);
      const pid = Number(parts[0]);
      if (!Number.isFinite(pid)) continue;
      procs.push({ pid: pid, name: parts[1], cpuPercent: Number(parts[2]) || 0, memPercent: Number(parts[3]) || 0 });
    }
    return { platform: process.platform, sortBy: sortBy, processes: procs.slice(0, limit) };
  } catch (e) {
    return { error: String((e && e.message) || e) };
  }
}
