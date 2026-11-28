---
name: security-baseline
description: A read-only security posture checklist: autoruns, installed software, and recent errors. Use for a quick safety review.
version: 0.1.0
required_tools: ["butler_startup_items","butler_installed_software","butler_event_errors"]
triggers: ["安全","合规","基线","杀毒","防火墙","异常启动","security","baseline"]
tags: ["it-ops"]
---

# Security Baseline

## Trigger
The user wants a quick security posture check or suspects unwanted autoruns.

## Decision tree
- Unknown autorun entries: list and flag, do not disable.
- Unexpected software: flag for user review.
- Repeated security-related errors: advise a full AV scan.

## Flow
1. Call **butler_startup_items** to review autoruns by scope.
2. Call **butler_installed_software** to spot unexpected programs.
3. Call **butler_event_errors** for security-relevant events.

## Guardrails
- Read-only. Never disable security software or edit Run keys.
- Report, do not act; let the user decide.

## Output format
- 结论: overall posture and top flags.
- 证据: autoruns and software of note.
- 建议操作: user-review list.

