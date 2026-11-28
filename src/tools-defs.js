export const TOOL_DEFS = [
  {
    name: "butler_system_info",
    description: "Report OS, hostname, CPU, memory, uptime and Node environment. Read-only.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "butler_disk_usage",
    description: "Report per-volume disk capacity, used and free space. Read-only.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "butler_process_top",
    description: "List top processes by memory (or CPU on POSIX). Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "integer", minimum: 1, maximum: 50, default: 10 },
        sortBy: { type: "string", enum: ["memory", "cpu"], default: "memory" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "butler_find_files",
    description: "Find files under a root directory by filename wildcard (* and ?). Read-only.",
    inputSchema: {
      type: "object",
      properties: {
        root: { type: "string", description: "Directory to search (absolute or relative)." },
        pattern: { type: "string", default: "*", description: "Filename wildcard, e.g. *.log or report*." },
        maxResults: { type: "integer", minimum: 1, maximum: 1000, default: 100 },
      },
      required: ["root"],
      additionalProperties: false,
    },
  },
  {
    name: "butler_organize_plan",
    description: "Produce a DRY-RUN plan that groups files in a directory into category folders. Never moves files.",
    inputSchema: {
      type: "object",
      properties: { dir: { type: "string" } },
      required: ["dir"],
      additionalProperties: false,
    },
  },
  {
    name: "butler_list_skills",
    description: "List the bundled Agent Skills (id, description, required tools, triggers). Read-only.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "butler_diagnose",
    description: "Match a natural-language symptom to bundled skills and suggest read-only checks.",
    inputSchema: {
      type: "object",
      properties: { symptom: { type: "string" } },
      required: ["symptom"],
      additionalProperties: false,
    },
  },
  {
    name: "butler_task_breakdown",
    description: "Decompose a goal into a safe phased plan: inspect, propose, confirm, execute, verify.",
    inputSchema: {
      type: "object",
      properties: { goal: { type: "string" } },
      required: ["goal"],
      additionalProperties: false,
    },
  },
  {
    name: "butler_guard_command",
    description: "Classify a shell command as safe, review or blocked before running it. Read-only.",
    inputSchema: {
      type: "object",
      properties: { command: { type: "string" } },
      required: ["command"],
      additionalProperties: false,
    },
  },
];
