import fsp from "node:fs/promises";
import { loadSkills } from "../lib/skills.js";

function score(skill, text) {
  let s = 0;
  const triggers = skill.triggers || [];
  for (const t of triggers) { if (t && text.indexOf(String(t).toLowerCase()) >= 0) s = s + 1; }
  if (text.indexOf(String(skill.id).toLowerCase()) >= 0) s = s + 2;
  return s;
}

export async function list_skills() {
  const skills = await loadSkills();
  return { count: skills.length, skills: skills.map(function (k) { return { id: k.id, description: k.description, requiredTools: k.requiredTools, triggers: k.triggers }; }) };
}

export async function read_skill(args) {
  const id = args && args.id;
  if (!id) throw new Error("id is required");
  const skills = await loadSkills();
  const k = skills.find(function (s) { return s.id === String(id); });
  if (!k) throw new Error("Unknown skill: " + id);
  let body = "";
  try { body = await fsp.readFile(k.path, "utf8"); } catch (e) { throw new Error("Cannot read skill file: " + k.path); }
  return { id: k.id, description: k.description, requiredTools: k.requiredTools, triggers: k.triggers, body: body };
}

export async function diagnose(args) {
  const symptom = args && args.symptom;
  if (!symptom) throw new Error("symptom is required");
  const text = String(symptom).toLowerCase();
  const skills = await loadSkills();
  const ranked = skills.map(function (k) { return { skill: k, score: score(k, text) }; }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; });
  return {
    symptom: symptom,
    matchedSkills: ranked.map(function (x) { return { id: x.skill.id, description: x.skill.description, requiredTools: x.skill.requiredTools, path: x.skill.path }; }),
    suggestedReadOnlyChecks: ["butler_system_info", "butler_disk_usage", "butler_process_top"],
    nextStep: ranked.length ? "Read skills/" + ranked[0].skill.id + "/SKILL.md, follow its decision tree, run only read-only checks, then propose actions for user confirmation." : "No dedicated skill matched. Do read-only recon, then use butler_task_breakdown.",
  };
}

export async function task_breakdown(args) {
  const goal = args && args.goal;
  if (!goal) throw new Error("goal is required");
  const text = String(goal).toLowerCase();
  const skills = await loadSkills();
  const ranked = skills.map(function (k) { return { skill: k, score: score(k, text) }; }).filter(function (x) { return x.score > 0; }).sort(function (a, b) { return b.score - a.score; });
  return {
    goal: goal,
    recommendedSkills: ranked.map(function (x) { return { id: x.skill.id, description: x.skill.description }; }),
    phases: [
      { phase: "understand", action: "Restate the goal and success criteria; identify scope." },
      { phase: "inspect", action: "Run read-only checks: butler_health_report / system_info / disk_usage / process_top / find_files." },
      { phase: "propose", action: "Write a plan. For file changes use butler_organize_plan or butler_quarantine_files (plan mode)." },
      { phase: "confirm", action: "Get explicit user approval before any mutating or destructive step." },
      { phase: "execute", action: "Execute only approved steps with confirm:true; prefer reversible actions." },
      { phase: "verify", action: "Verify outcome and report evidence." },
    ],
    guardrail: "Never run destructive commands. Classify any command with butler_guard_command before running it.",
  };
}
