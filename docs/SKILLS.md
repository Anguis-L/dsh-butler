# Writing skills

A skill is a folder under skills/<id>/ containing SKILL.md. The server reads them at runtime,
so adding a skill needs no code change.

## SKILL.md format

~~~
---
name: my-skill
description: One sentence, when to use it.
version: 0.1.0
required_tools: ["butler_system_info"]
triggers: ["keyword one", "关键词二"]
tags: ["it-ops"]
---

# My Skill

## Trigger
...
## Decision tree
...
## Flow
1. Call **butler_system_info** ...
## Guardrails
...
## Output format
...
~~~

Frontmatter arrays must be inline JSON arrays. The description is a single line.

## Rules of thumb

- Keep the body short and action-oriented; an agent reads it at run time.
- Reference tools by their exact MCP name in bold.
- Put safety constraints under Guardrails, not in prose.
- Triggers should include both Chinese and English phrasing for search recall.

## Bundled skills

| id | focus |
|---|---|
| disk-space-analysis | low disk space triage |
| bsod-analyzer | Windows blue-screen triage |
| file-organizer | dry-run folder sorting |
| it-asset-inventory | machine asset record |
| system-tuneup | performance and memory checks |
