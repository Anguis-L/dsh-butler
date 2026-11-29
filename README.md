# dsh-pc-steward

A **DSH (DeepSeek Harness) plugin**: a safe, DSH-native **PC steward** that inspects the machine,
plans file cleanup, matches symptoms to skills, and refuses destructive commands before they run.
The same tools also ship as a plain MCP server. Its aim is to be a dependable in-harness
replacement for heavyweight desktop "AI butler" apps.

## What it is

- A **DSH plugin**: package keywords (dsh, dsh-plugin, deepseek-harness) + a cordis bundle patch;
  the host half registers tools into DSH via ctx.tools.register().
- A **Model Context Protocol server**: the same tools are exposed over stdio at src/index.js.
- An **Agent Skills pack**: 5 SKILL.md playbooks in skills/.

## Install as a DSH plugin

~~~
# from npm (once published)
dsh plugin --profile web add dsh-pc-steward

# or straight from this repo
dsh plugin --profile web add github:Anguis-L/dsh-pc-steward

# local development (link a checkout)
dsh plugin --profile web add link:/absolute/path/to/dsh-pc-steward
~~~

Then restart dsh once, or let DSH HMR re-compose. Requires dsh >= 0.1.7-rc.1 and Node >= 22.

## Use as a plain MCP server

~~~
node src/index.js
~~~

Example MCP client config is in examples/mcp-config.json.

## Tools (22: 17 read-only + 5 confirm-gated actions)

| Tool | What it does |
|---|---|
| butler_system_info | OS, hostname, CPU, memory, uptime |
| butler_health_report | one-call health snapshot (system/disk/net/startup/errors/software) |
| butler_disk_usage | per-volume total / used / free |
| butler_process_top | top processes by memory (CPU on POSIX) |
| butler_find_files | bounded filename wildcard search |
| butler_find_large_files | largest files under a directory |
| butler_organize_plan | dry-run folder grouping plan |
| butler_dir_size | total size + largest subfolders of a directory |
| butler_network_info | network interfaces and addresses |
| butler_startup_items | Windows Run-key / Startup-folder autoruns |
| butler_event_errors | recent Windows System event-log errors |
| butler_installed_software | installed software names (Windows uninstall registry) |
| butler_open_path | open a path in the OS file manager (confirm-gated) |
| butler_open_url | open an http(s) URL in the browser (confirm-gated) |
| butler_open_app | launch an application by path (confirm-gated) |
| butler_kill_process | terminate a process by pid/name (confirm-gated; critical protected) |
| butler_quarantine_files | move a folder's files into a reversible _quarantine (confirm-gated) |
| butler_list_skills | list bundled skills |
| butler_read_skill | read a skill's full SKILL.md body |
| butler_diagnose | map a symptom to a skill |
| butler_task_breakdown | phased safe plan for a goal |
| butler_guard_command | classify a command before running |

## Skills

| Skill | Focus |
|---|---|
| disk-space-analysis | low disk space triage |
| bsod-analyzer | Windows blue-screen triage |
| file-organizer | dry-run folder sorting |
| it-asset-inventory | machine asset record |
| system-tuneup | performance and memory checks |
| network-diagnosis | network / DNS / VPN triage |
| startup-optimization | boot-time autorun inspection |
| software-audit | installed-software inventory |
| driver-diagnosis | driver problem triage |
| event-log-triage | recent event-log error triage |
| disk-performance | slow / high disk usage triage |
| security-baseline | read-only security posture check |

## Scheduled inspection

Run a daily health check from a DSH scheduled task by calling **butler_health_report** (quick:true for a fast pass). The report returns summary flags such as near-full disks, memory pressure, recent errors and autorun count.

## Safety

Read-only by default. Mutations are returned as dry-run plans and require explicit user approval.
butler_guard_command scores any command as safe / review / blocked before it is run.
All action tools (open, kill, quarantine) return a plan by default and only act when called with confirm:true; critical system processes and system directories are refused.

## Layout

~~~
index.js            DSH plugin host half (registers tools)
cordis.patch.yml    DSH bundle patch (mount point)
lib/hostdeps.mjs    defineTool resolver with fallback
src/                MCP server + tool implementations
skills/             SKILL.md playbooks
docs/               architecture, security, skill authoring
examples/           sample MCP client config
test/               node:test suite
~~~

## Usage examples

See docs/USAGE.md for realistic prompts, tool flows and a daily-inspection recipe.

## Test

~~~
node --test
~~~

## License

MIT. See LICENSE.
