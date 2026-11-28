---
name: it-asset-inventory
description: Summarize a machine's hardware and OS facts into a lightweight asset record for IT inventory. Read-only.
version: 0.1.0
required_tools: ["butler_system_info", "butler_disk_usage"]
triggers: ["资产盘点", "asset inventory", "硬件信息", "设备信息", "it资产", "盘点", "inventory"]
tags: ["it-ops", "inventory"]
---

# IT Asset Inventory

## Trigger
The user wants a machine profile for inventory, handover, or support records.

## Decision tree
- If a fixed schema is required, ask for the target fields first.
- If only a quick summary is needed, produce the default record below.

## Flow
1. Call **butler_system_info** for hostname, OS, CPU, memory and uptime.
2. Call **butler_disk_usage** for storage capacity per volume.
3. Assemble a compact record and optionally emit JSON for import.

## Guardrails
- Read-only. Do not install agents or change hostnames.
- Avoid collecting personal data; keep to hardware and OS facts.

## Output format
- 结论: one-line machine identity.
- 证据: CPU, memory, OS, disks.
- 建议操作: optional JSON export.
