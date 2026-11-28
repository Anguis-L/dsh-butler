---
name: file-organizer
description: Build a dry-run plan that sorts a cluttered folder into category subfolders (Images, Documents, Archives, Code, Audio, Video, Other). Never moves files without explicit approval.
version: 0.1.0
required_tools: ["butler_organize_plan", "butler_find_files"]
triggers: ["整理文件", "整理桌面", "文件分类", "folder cleanup", "organize files", "杂乱", "归类"]
tags: ["productivity", "files"]
---

# File Organizer

## Trigger
The user wants to tidy a folder, desktop or download directory, or asks how files can be grouped.

## Decision tree
- If the target folder is not specified, ask which folder before scanning.
- If it is a system or code repository folder, refuse to auto-sort and explain why.
- If the folder has more than 500 files, summarize by category first and plan in batches.

## Flow
1. Call **butler_organize_plan** on the target folder to get a dry-run grouping and summary.
2. Call **butler_find_files** if the user wants to preview specific file types first.
3. Show the plan grouped by category with counts.
4. Only after explicit approval, perform moves with reversible steps and log every move.

## Guardrails
- The plan tool never moves files; treat its output as a proposal only.
- Never overwrite existing files; resolve name collisions by suffixing.
- Keep a manifest of moves so the operation can be undone.

## Output format
- 结论: how many files would move into which categories.
- 证据: the dry-run summary counts.
- 建议操作: proposed moves, marked as awaiting approval.
