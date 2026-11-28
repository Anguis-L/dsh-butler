---
name: startup-optimization
description: Inspect autorun items and boot-time load to explain a slow startup, read-only, before recommending any disable. Use when the user says boot is slow.
version: 0.1.0
required_tools: ["butler_startup_items", "butler_process_top", "butler_system_info"]
triggers: ["开机慢", "启动项", "开机启动", "启动慢", "autostart", "startup", "boot slow"]
tags: ["it-ops", "performance"]
---

# Startup Optimization

## Trigger
The user reports slow boot or too many programs launching at login.

## Decision tree
- Many Run-key entries: list by scope first (HKCU vs HKLM vs startup folder).
- Heavy memory processes at boot: correlate with process list.
- Unknown or suspicious entries: advise a security check, do not disable blindly.

## Flow
1. Call **butler_startup_items** to list autorun entries and their commands.
2. Call **butler_process_top** sorted by memory to see what is actually heavy.
3. Call **butler_system_info** for memory and CPU context.
4. Propose a short, reversible shortlist to disable; never disable on your own.

## Guardrails
- Read-only. Do not delete Run keys or move startup files without explicit approval.
- Keep security/antivirus and input-device drivers out of any disable suggestion.

## Output format
- 结论: how many autoruns and the heaviest ones.
- 证据: entries and process memory.
- 建议操作: reversible shortlist marked needs-approval.
