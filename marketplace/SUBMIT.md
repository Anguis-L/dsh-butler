# Submitting dsh-pc-steward to the dshmarket catalog

The market (dshmarket) only lists plugins from the curated catalog repo
**awesome-dsh-plugin/awesome-dsh-plugin**. To get listed, open ONE PR there that
adds a single file:

    data/plugins/Anguis-L__dsh-pc-steward.yml

Use the ready-made entry in this folder (marketplace/Anguis-L__dsh-pc-steward.yml).

## Steps

1. Fork awesome-dsh-plugin/awesome-dsh-plugin.
2. Add data/plugins/Anguis-L__dsh-pc-steward.yml with that content.
3. Open a PR; the site and dshmarket pick it up automatically (usually within a day).

## Eligibility already satisfied

- package.json declares the dsh.bundle manifest (dsh.bundle.patch) -> installable via dsh plugin add.
- GitHub topic dsh-plugin is set on the repo.
- Real, working code with a passing test suite.

## One gotcha

The catalog requires the repo to be at least 1 day old. This repo was created on
2026-11-28, so submit the PR on or after 2026-11-29.
