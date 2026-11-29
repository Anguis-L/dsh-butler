import { system_info, disk_usage, process_top } from "./system.js";
import { network_info } from "./net.js";
import { startup_items, event_errors, installed_software } from "./winops.js";
import { list_skills } from "./butler.js";
import { gb } from "../lib/format.js";

function buildSummary(o) {
  const flags = [];
  const disks = Array.isArray(o.disks) ? o.disks : [];
  for (const d of disks) {
    if (typeof d.usedPercent === "number" && d.usedPercent >= 90) flags.push("disk " + d.mount + " " + d.usedPercent + "% full");
  }
  if (o.system && o.system.totalMemBytes) {
    const pct = Math.round((1 - o.system.freeMemBytes / o.system.totalMemBytes) * 100);
    if (pct >= 90) flags.push("memory pressure " + pct + "%");
  }
  if (o.recentErrors && o.recentErrors.count > 0) flags.push(o.recentErrors.count + " recent system errors");
  if (o.startup && o.startup.count > 15) flags.push(o.startup.count + " startup items");
  return { healthy: flags.length === 0, flags: flags };
}

function buildRecommendations(o) {
  const recs = [];
  const disks = Array.isArray(o.disks) ? o.disks : [];
  for (const d of disks) {
    if (typeof d.usedPercent === "number" && d.usedPercent >= 90) recs.push({ area: "disk", target: d.mount, action: "Free space: run butler_dir_size / butler_find_large_files, then butler_quarantine_files (plan first, needs approval)." });
  }
  if (o.system && o.system.totalMemBytes) {
    const pct = Math.round((1 - o.system.freeMemBytes / o.system.totalMemBytes) * 100);
    if (pct >= 90) recs.push({ area: "memory", action: "Check butler_process_top; review startup-optimization skill." });
  }
  if (o.recentErrors && o.recentErrors.count > 0) recs.push({ area: "stability", action: "Review with butler_event_errors and the event-log-triage skill." });
  if (o.startup && o.startup.count > 15) recs.push({ area: "startup", action: "Review autoruns with butler_startup_items and the startup-optimization skill." });
  return recs;
}

export async function health_report(args) {
  const quick = args && args.quick === true;
  const out = { ok: true, generatedAt: new Date().toISOString(), quick: quick };
  try { const s = await system_info(); out.system = { platform: s.platform, release: s.release, cpuCount: s.cpuCount, totalMemBytes: s.totalMemBytes, totalMemGB: gb(s.totalMemBytes), freeMemBytes: s.freeMemBytes, freeMemGB: gb(s.freeMemBytes), uptimeSeconds: s.uptimeSeconds }; } catch (e) { out.system = { error: String((e && e.message) || e) }; }
  try { const d = await disk_usage(); out.disks = (d.volumes || []).map(function (v) { return { mount: v.mount, usedPercent: v.usedPercent, freeGB: v.freeGB, totalGB: v.totalGB }; }); } catch (e) { out.disks = []; }
  try { const p = await process_top({ limit: 3 }); out.topProcesses = p.processes || []; } catch (e) { out.topProcesses = []; }
  try { const n = await network_info(); out.network = { interfaces: (n.interfaces || []).length, addresses: (n.interfaces || []).reduce(function (a, i) { return a + ((i.addresses && i.addresses.length) || 0); }, 0) }; } catch (e) { out.network = { error: String((e && e.message) || e) }; }
  try { const st = await startup_items(); out.startup = { count: st.count || 0 }; } catch (e) { out.startup = { error: String((e && e.message) || e) }; }
  try { const ev = await event_errors({ limit: 5 }); out.recentErrors = { count: ev.count || 0, sample: (ev.events || []).slice(0, 2) }; } catch (e) { out.recentErrors = { error: String((e && e.message) || e) }; }
  if (!quick) { try { const sw = await installed_software(); out.software = { count: sw.count || 0 }; } catch (e) { out.software = { error: String((e && e.message) || e) }; } }
  try { const sk = await list_skills(); out.skills = { count: sk.count || 0 }; } catch (e) {}
  out.summary = buildSummary(out);
  out.recommendations = buildRecommendations(out);
  return out;
}
