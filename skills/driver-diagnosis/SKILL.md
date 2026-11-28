---
name: driver-diagnosis
description: Triage suspected driver problems (device errors, crashes, audio/graphics glitches) with read-only checks. Use when the user blames a driver.
version: 0.1.0
required_tools: ["butler_event_errors","butler_system_info","butler_installed_software"]
triggers: ["驱动","驱动异常","设备管理器","显卡驱动","声卡","device error","driver"]
tags: ["it-ops"]
---

# Driver Diagnosis

## Trigger
The user reports device errors, sudden crashes, or graphics/audio glitches and suspects a driver.

## Decision tree
- Recent System errors naming a driver or device: focus there.
- No errors but specific hardware misbehaves: suspect driver version, not hardware.
- OS build very new: suspect incompatibility, advise vendor driver from official site.

## Flow
1. Call **butler_event_errors** and look for driver/device sources.
2. Call **butler_system_info** for OS build and hardware context.
3. Call **butler_installed_software** to note driver suites already present.
4. Propose read-only checks; only suggest a driver update, never install it silently.

## Guardrails
- Read-only. Never install or roll back drivers without explicit approval.
- Do not disable devices to test without user consent.

## Output format
- 结论: likely driver vs hardware.
- 证据: error sources and OS build.
- 建议操作: read-only checks, then optional update marked needs-approval.

