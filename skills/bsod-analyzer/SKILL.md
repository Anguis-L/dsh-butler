---
name: bsod-analyzer
description: Triage Windows blue-screen (BSOD) reports by collecting stop-code context and pointing to safe next checks. Read-only, never touches crash dumps without approval.
version: 0.1.0
required_tools: ["butler_system_info", "butler_find_files", "butler_guard_command"]
triggers: ["蓝屏", "bsod", "蓝屏代码", "停止代码", "stop code", "bugcheck", "crash", "死机重启"]
tags: ["it-ops", "stability", "windows"]
---

# BSOD Analyzer

## Trigger
The user reports a blue screen, a stop code, or repeated unexpected reboots on Windows.

## Decision tree
- If a stop code is given, map it to a likely subsystem (memory, storage, driver, power).
- If no code is given, ask for the code or the time of the crash before guessing.
- If the machine will not boot, stop and escalate with the collected facts.

## Flow
1. Call **butler_system_info** to record OS build, uptime and hardware facts.
2. Call **butler_find_files** under C:/Windows/Minidump and C:/Windows/MEMORY.DMP to confirm dumps exist.
3. Summarize likely causes for the stop code and list safe verification steps.
4. If a fix action is suggested, classify it with **butler_guard_command** first.

## Guardrails
- Do not delete or move dump files by default; they are the primary evidence.
- Do not run driver installers or registry edits without explicit approval.
- Do not claim a definitive root cause from a stop code alone; present it as a hypothesis.

## Output format
- 结论: most likely subsystem and confidence.
- 证据: OS build, dump presence, stop code.
- 建议操作: read-only checks first, then optional fixes marked needs-approval.
