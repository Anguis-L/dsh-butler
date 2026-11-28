---
name: disk-performance
description: Diagnose slow disk or high disk usage by locating large folders/files and pressure. Use when the machine is slow on disk I/O.
version: 0.1.0
required_tools: ["butler_disk_usage","butler_process_top","butler_find_large_files","butler_dir_size"]
triggers: ["磁盘慢","读写慢","磁盘占用高","硬盘慢","disk slow","disk usage high"]
tags: ["it-ops"]
---

# Disk Performance

## Trigger
The user reports slow reads/writes, a hot disk, or an almost-full drive slowing the system.

## Decision tree
- Volume nearly full: free space first (see disk-space-analysis).
- Space fine but slow: look at heavy processes and large files.
- One folder dominates: drill with dir_size, then find_large_files.

## Flow
1. Call **butler_disk_usage** for free space per volume.
2. Call **butler_process_top** for disk-heavy processes.
3. Call **butler_dir_size** on the user's home to find the biggest subfolders.
4. Call **butler_find_large_files** to list specific large files.

## Guardrails
- Read-only. Never delete files; propose quarantine with approval.
- Avoid scanning system roots deeply.

## Output format
- 结论: full vs busy vs large-file cause.
- 证据: volumes, processes, top folders/files.
- 建议操作: reversible cleanup marked needs-approval.

