# Project instructions

## Git

- Commit when a task is finished, on `develop`, without asking for approval
  first. A local commit is reversible; a push is not.
- One commit per task, in the repository's existing Conventional Commits style
  (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`): English subject, body that
  explains why.
- Commit only after the task's own verification passes (`npm run build`, plus
  tests when they exist). If verification fails, do not commit; report the
  failure instead.
- Stage only the files the task changed. Leave unrelated working-tree changes
  uncommitted and list them in the reply.
- If the current branch is not `develop`, switch to it before committing. Stop
  and ask if the switch would conflict with uncommitted changes.
- Never push, amend, rebase, force-push, or open a pull/merge request unless
  asked.
- Never commit credentials or secrets.
- Questions and read-only work produce no commit.

## Project

Fishy is a Vue 3 + Vite fishing forecast app. All user-visible text goes through
`src/composables/useI18n.js`; add both `zh` and `en` entries for any new string.
