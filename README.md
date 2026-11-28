# ai-butler-kit

A small, dependency-free **Model Context Protocol (MCP) server** plus an **Agent Skills pack**
that gives any compatible agent a safe, inspectable **PC-butler** toolkit: inspect the machine,
diagnose common problems, plan file cleanup, and refuse destructive commands before they run.

It is a reusable spine, not a monolithic app. The host brings the chat UI, model routing and memory;
this kit brings the skills, the read-only tools and the safety guardrails.

## Highlights

- **Zero runtime dependencies** — pure Node.js ESM, starts instantly, easy to audit.
- **Read-only by design** — every tool inspects; changes are returned as dry-run plans for approval.
- **Agent Skills included** — 5 SKILL.md playbooks (disk, BSOD, file organizer, asset inventory, tuneup).
- **Safe by default** — butler_guard_command classifies shell commands as safe / review / blocked.
- **Portable** — works with any MCP client (Claude Desktop, Claude Code, Codex, custom hosts).

## Quickstart

Requires Node.js 18 or newer.

~~~
node src/index.js
~~~

The server speaks MCP over stdio. Point your MCP client at it:

~~~
{
  "mcpServers": {
    "ai-butler-kit": {
      "command": "node",
      "args": ["/absolute/path/to/ai-butler-kit/src/index.js"]
    }
  }
}
~~~

See examples/mcp-config.json for a ready snippet.

## Tools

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

## Test

~~~
node --test
~~~

## Layout

~~~
src/        MCP server (index, server, tools, lib)
skills/     SKILL.md playbooks
docs/       architecture, security, skill authoring
examples/   sample MCP client config
test/       node:test suite
~~~

## Roadmap

- richer cross-platform process metrics
- signed skill manifests
- optional adapter for the official MCP SDK
- more IT-ops skills (network, driver, startup items)

## License

MIT. See LICENSE.
