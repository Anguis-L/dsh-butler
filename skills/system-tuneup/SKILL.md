---
name: system-tuneup
description: A safe checklist to inspect performance and memory pressure before recommending any change. Use when a computer feels slow or laggy.
version: 0.1.0
required_tools: ["butler_system_info", "butler_process_top", "butler_disk_usage"]
triggers: ["电脑卡", "太慢", "很卡", "memory", "内存占用", "性能", "slow", "lag", "tune up", "优化"]
tags: ["it-ops", "performance"]
---

# System Tuneup

## Trigger
The user says the computer is slow, laggy, hot, or low on memory.

## Decision tree
- If memory or CPU is the stated problem, inspect top processes first.
- If disk is nearly full, run the disk-space-analysis skill instead.
- If nothing looks saturated, consider startup items and background apps, read-only.

## Flow
1. Call **butler_system_info** for memory total and free and CPU count.
2. Call **butler_process_top** sorted by memory, then optionally by CPU on POSIX.
3. Call **butler_disk_usage** to rule out free-space pressure.
4. Report the top resource consumers and safe suggestions only.

## Guardrails
- Read-only. Never kill processes or disable services without explicit approval.
- Never run registry cleaners or tweak tools automatically.
- If a process looks suspicious, advise a security check rather than terminating it.

## Output format
- 结论: whether memory, CPU or disk is the bottleneck.
- 证据: top processes and free memory.
- 建议操作: safe suggestions marked needs-approval.
