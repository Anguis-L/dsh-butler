---
name: network-diagnosis
description: Diagnose network problems (no connectivity, slow, DNS or VPN issues) with read-only checks and a clear next-step list. Use when the user reports network trouble.
version: 0.1.0
required_tools: ["butler_network_info", "butler_system_info"]
triggers: ["断网", "没网", "网速慢", "网络问题", "dns", "vpn", "连不上", "network", "offline"]
tags: ["it-ops", "network"]
---

# Network Diagnosis

## Trigger
The user cannot reach the network, reports slow speed, or suspects DNS or VPN trouble.

## Decision tree
- No interface with a non-internal address: treat as link/down or adapter problem.
- Only Tailscale/VPN addresses present: suspect VPN routing rather than physical link.
- Address present but sites still fail: suspect DNS or upstream, not the local adapter.

## Flow
1. Call **butler_network_info** to list interfaces and non-internal addresses.
2. Call **butler_system_info** for host and uptime context.
3. Summarize which adapters are up, whether a VPN/Tailscale path is active, and likely cause.
4. Propose read-only next checks (ping gateway, flush DNS) and ask before any change.

## Guardrails
- Read-only. Do not reset adapters, flush DNS, or change routes without explicit approval.
- Never disable a VPN or firewall automatically.

## Output format
- 结论: likely layer (link, VPN, DNS, upstream).
- 证据: interfaces and addresses.
- 建议操作: read-only checks first, then optional fixes marked needs-approval.
