---
name: event-log-triage
description: Read and triage recent Windows System event-log errors into likely causes. Use when the user wants to know why the machine is misbehaving.
version: 0.1.0
required_tools: ["butler_event_errors","butler_system_info"]
triggers: ["事件查看器","系统错误","事件日志","error log","event log","崩溃原因"]
tags: ["it-ops"]
---

# Event Log Triage

## Trigger
The user asks why the system is unstable, or wants the recent errors reviewed.

## Decision tree
- Many storage/disk errors: suspect disk health, run disk tools.
- Repeated application crashes: suspect that app, not the OS.
- Power/kernel errors: suspect hardware or power.

## Flow
1. Call **butler_event_errors** for the most recent critical/error events.
2. Call **butler_system_info** for OS build and uptime.
3. Group events by source and give a plain-language read.

## Guardrails
- Read-only. Do not clear the event log.
- Do not claim a single event proves a root cause.

## Output format
- 结论: grouped likely causes.
- 证据: event sources and IDs.
- 建议操作: targeted read-only follow-ups.

