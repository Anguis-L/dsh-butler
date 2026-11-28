---
name: disk-space-analysis
description: Diagnose low disk space on Windows, macOS or Linux and propose safe, reversible cleanup. Use when the user reports a full disk, low disk space, or a red drive.
version: 0.1.0
required_tools: ["butler_disk_usage", "butler_find_files", "butler_organize_plan"]
triggers: ["磁盘满了", "空间不足", "磁盘空间", "c盘红了", "硬盘满", "low disk", "disk full", "out of space", "cleanup", "清理磁盘"]
tags: ["it-ops", "storage", "diagnosis"]
---

# Disk Space Analysis

## Trigger
The user says a drive is full, a volume bar is red, or the machine cannot write files
because of free-space pressure.

## Decision tree
- If a specific volume is named, inspect that volume first; otherwise inspect all volumes.
- If free space is above 15 percent, treat as informational and stop after reporting.
- If free space is below 15 percent, look for the largest reclaimable folders before proposing anything.

## Flow
1. Call **butler_disk_usage** to get per-volume total, used and free bytes.
2. Call **butler_find_files** with a pattern such as *.log or *.tmp under the user's home to spot large stale files.
3. Call **butler_organize_plan** on messy target folders to show a dry-run grouping.
4. Present a ranked list of safe cleanup candidates with estimated reclaim size.

## Guardrails
- Read-only by default. Never delete, move or compress files without explicit user approval.
- Never target system folders (Windows, Program Files, /System, /usr) for cleanup.
- Prefer reversible actions: move to a quarantine folder rather than delete.

## Output format
- 结论: free space per volume.
- 证据: the largest candidates found.
- 建议操作: ordered list, each marked safe or needs-approval.
