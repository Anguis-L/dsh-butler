# dsh-butler

A **DSH (DeepSeek Harness) plugin** that gives the harness a safe, inspectable **PC-butler** toolkit:
diagnose the machine, plan file cleanup, match symptoms to skills, and refuse destructive commands
before they run. It also ships as a plain MCP server for any MCP client.

## What it is

- A **DSH plugin**: declared via package.json keywords (dsh, dsh-plugin, deepseek-harness) and a
  cordis bundle patch; the host half registers tools into DSH through ctx.tools.register().
- A **Model Context Protocol server**: the same tools are exposed over stdio at src/index.js.
- An **Agent Skills pack**: 5 SKILL.md playbooks in skills/.

## Install as a DSH plugin

~~~
# from npm (once published)
dsh plugin --profile web add dsh-butler

# or straight from this repo
dsh plugin --profile web add github:Anguis-L/dsh-butler
~~~

Then restart dsh once (plugins assemble at the bundle layer). Requires dsh >= 0.1.7-rc.1 and Node >= 22.

## Use as a plain MCP server

~~~
node src/index.js
~~~

Example MCP client config is in examples/mcp-config.json.

## Tools (read-only by default)

| Tool | What it does |
|---|---|
| butler_system_info | OS, hostname, CPU, memory, uptime |
| butler_disk_usage | per-volume total / used / free |
| butler_process_top | top processes by memory (CPU on POSIX) |
| butler_find_files | bounded filename wildcard search |
| butler_organize_plan | dry-run folder grouping plan |
| butler_list_skills | list bundled skills |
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

## Safety

Read-only by default. Mutations are returned as dry-run plans and require explicit user approval.
butler_guard_command scores any command as safe / review / blocked before it is run.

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

## Test

~~~
node --test
~~~

## License

MIT. See LICENSE.
