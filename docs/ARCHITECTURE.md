# Architecture

dsh-pc-steward is intentionally small and dependency-free. It is three things in one repo:

1. **A Model Context Protocol (MCP) server** exposed over stdio (JSON-RPC 2.0, newline-delimited).
2. **An Agent Skills pack** in the standard SKILL.md format (YAML frontmatter + Markdown body).

## Message flow

~~~
stdin (newline JSON-RPC) -> src/index.js
  -> src/server.js handleMessage()
     -> tools/list   returns src/tools-defs.js schemas
     -> tools/call   dispatches via src/tools/index.js
        -> src/tools/system.js | files.js | butler.js
           -> src/lib/skills.js  (reads skills/*/SKILL.md)
           -> src/lib/safety.js  (command classifier)
stdout (newline JSON-RPC response)
~~~

## Why zero dependencies

The MCP transport is a thin JSON-RPC loop. Keeping it dependency-free means the server
starts instantly, audits easily, and never breaks on a transitive dependency. Swapping in
the official MCP SDK later is a local change confined to src/index.js and src/server.js.

## Tool surface (read-only by design)

| Tool | Purpose | Mutates |
|---|---|---|
| butler_system_info | OS, CPU, memory, uptime | no |
| butler_disk_usage | per-volume capacity | no |
| butler_process_top | top processes | no |
| butler_find_files | bounded filename search | no |
| butler_organize_plan | dry-run grouping plan | no |
| butler_list_skills | list bundled skills | no |
| butler_diagnose | symptom to skill matcher | no |
| butler_task_breakdown | phased safe plan | no |
| butler_guard_command | classify a command | no |

Every tool is inspect-only. Where a change is implied (file organization), the server
returns a plan and asks the caller to obtain user approval before acting.

## Skills

Skills live in skills/<id>/SKILL.md. The frontmatter carries name, description, version,
required_tools and triggers. The body is a short playbook: Trigger, Decision tree, Flow,
Guardrails, Output format. src/lib/skills.js parses frontmatter with no YAML dependency.

## Relation to a Marvis-style butler

A butler agent is a stack: shell, router, skills, tools, memory, safety. This repo provides
the **skills + read-only tools + safety** spine that any MCP host can mount; the host brings
the shell, model routing and memory. Specialized IT-ops playbooks are added as new skills,
not as new code.
