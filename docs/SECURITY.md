# Security model

## Principles

1. **Read-only by default.** Every shipped tool inspects; none deletes, moves or executes arbitrary shell.
2. **Plan, then approve.** Mutating work is returned as a dry-run plan. The calling agent must get explicit user approval before applying it.
3. **Classify before execute.** The butler_guard_command tool scores a command as safe, review or blocked so an agent can refuse destructive input.
4. **Least data.** Tools return only what the task needs; no secrets, no browsing history, no personal files beyond the paths the user names.

## Command classifier

blocked patterns include recursive delete, drive format, diskpart, shutdown/reboot, registry delete and raw device writes.
review patterns include rm, mv, chmod, chown, reg add, schtasks, taskkill, net user, sc delete, cp -r and overwriting system paths.
anything else is reported safe, still subject to the user's intent.

The classifier is a guardrail, not a sandbox. Run untrusted work inside an OS sandbox.

## Reporting

If you find a vulnerability, open a private security advisory on the GitHub repository
rather than a public issue.
