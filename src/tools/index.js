import { system_info, disk_usage, process_top } from "./system.js";
import { find_files, organize_plan } from "./files.js";
import { find_large_files, open_path } from "./actions.js";
import { open_url, open_app, kill_process, quarantine_files } from "./control.js";
import { health_report } from "./report.js";
import { list_skills, read_skill, diagnose, task_breakdown } from "./butler.js";
import { network_info } from "./net.js";
import { startup_items, event_errors, installed_software } from "./winops.js";
import { dir_size } from "./size.js";
import { classifyCommand } from "../lib/safety.js";

export async function callTool(name, args) {
  switch (name) {
    case "butler_system_info": return system_info(args);
    case "butler_health_report": return health_report(args);
    case "butler_disk_usage": return disk_usage(args);
    case "butler_process_top": return process_top(args);
    case "butler_find_files": return find_files(args);
    case "butler_find_large_files": return find_large_files(args);
    case "butler_organize_plan": return organize_plan(args);
    case "butler_dir_size": return dir_size(args);
    case "butler_network_info": return network_info(args);
    case "butler_startup_items": return startup_items(args);
    case "butler_event_errors": return event_errors(args);
    case "butler_installed_software": return installed_software(args);
    case "butler_open_path": return open_path(args);
    case "butler_open_url": return open_url(args);
    case "butler_open_app": return open_app(args);
    case "butler_kill_process": return kill_process(args);
    case "butler_quarantine_files": return quarantine_files(args);
    case "butler_list_skills": return list_skills(args);
    case "butler_read_skill": return read_skill(args);
    case "butler_diagnose": return diagnose(args);
    case "butler_task_breakdown": return task_breakdown(args);
    case "butler_guard_command": return classifyCommand(args && args.command);
    default: throw new Error("Unknown tool: " + name);
  }
}
