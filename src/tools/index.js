import { system_info, disk_usage, process_top } from "./system.js";
import { find_files, organize_plan } from "./files.js";
import { list_skills, diagnose, task_breakdown } from "./butler.js";
import { classifyCommand } from "../lib/safety.js";

export async function callTool(name, args) {
  switch (name) {
    case "butler_system_info": return system_info(args);
    case "butler_disk_usage": return disk_usage(args);
    case "butler_process_top": return process_top(args);
    case "butler_find_files": return find_files(args);
    case "butler_organize_plan": return organize_plan(args);
    case "butler_list_skills": return list_skills(args);
    case "butler_diagnose": return diagnose(args);
    case "butler_task_breakdown": return task_breakdown(args);
    case "butler_guard_command": return classifyCommand(args && args.command);
    default: throw new Error("Unknown tool: " + name);
  }
}
