# Changelog

## 0.4.2
- Desktop compatibility fix: dsh-tools@0.2.x defineTool requires output { schema, render }; updated tool registration and required params.
- hostdeps: locate @deepseek-ai/dsh-tools under Program Files / DSH_HOST_MODULES; local fallback only under tests.

## 0.4.1
- Add humanSize (B/KB/MB/GB); dir_size and find_large_files now include human sizes; mb uses 2 decimals.

## 0.4.0
- Usability: human-readable sizes (GB/MB) on disks, dir_size and find_large_files.
- health_report now returns ok + actionable recommendations, and human memory/disk fields.
- Add docs/USAGE.md with real prompts, tool flows and a daily-inspection recipe.
- Tests: 17 passing.

## 0.3.0
- Add butler_health_report (one-call health snapshot, suitable for scheduled inspection).
- Add butler_read_skill (read a skill's full SKILL.md body).
- Expand skills to 12 (driver-diagnosis, event-log-triage, disk-performance, security-baseline).
- Tests: 16 passing; every tool def covered.

## 0.2.0
- Add confirm-gated action tools: open_url, open_app, kill_process, quarantine_files.
- 20 tools, 16 tests.

## 0.1.0
- Initial DSH plugin: diagnostics, file plans, skills, command guard, MCP + DSH host halves.
