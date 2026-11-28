# Contributing

- Keep tools read-only by default. Any mutating action must be confirm-gated (confirm:true) and reversible.
- Refuse critical system processes and system directories.
- Add or change a tool: update src/tools-defs.js, src/tools/index.js, and test/tools.test.js (the coverage test fails if a def has no dispatcher/test).
- Add a skill: create skills/<id>/SKILL.md with inline JSON arrays for required_tools and triggers.
- Run node --test before committing.
