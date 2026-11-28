---
name: software-audit
description: Produce a read-only software inventory of a Windows machine for asset or compliance review. Use when the user asks what is installed.
version: 0.1.0
required_tools: ["butler_installed_software", "butler_system_info"]
triggers: ["软件清单", "装了哪些", "已安装软件", "资产盘点", "合规", "卸载", "inventory", "installed software"]
tags: ["it-ops", "inventory"]
---

# Software Audit

## Trigger
The user wants an installed-software list for audit, handover, or compliance.

## Decision tree
- If a specific product is asked about, filter the list by name.
- If a full export is wanted, output sorted names and offer JSON.

## Flow
1. Call **butler_installed_software** for display names from the uninstall registry.
2. Call **butler_system_info** to attach host and OS identity.
3. Summarize count, notable products, and any duplicates or stale versions.

## Guardrails
- Read-only. Do not uninstall, update, or modify software.
- Avoid collecting license keys or personal data.

## Output format
- 结论: total installed count and host identity.
- 证据: notable or requested product names.
- 建议操作: optional JSON export or targeted follow-up.
