---
name: commit-after-verified
description: >-
  Commit verified work to git after the user confirms fixes are OK and before
  starting a new task. Use when the user says things like "норм", "ок",
  "проверил", "работает", "вроде норм", approves bugfixes, or switches to a
  unrelated new assignment after a coding session. Do NOT use for question-only
  replies or when there are no file changes.
---

# Commit After User Verified

## When to run (mandatory)

Run this workflow **before** starting a **new unrelated task** if **all** are true:

1. Code was changed in this session (or earlier unstaged work exists).
2. The user **confirmed** the last changes are acceptable, for example:
   - «норм», «ок», «вроде норм», «работает», «проверил», «устраивает»
   - silence on bugs + clearly new topic («давай теперь …», «что дальше», new feature)
3. There is something to commit (`git status` shows changes).

**Skip** if:
- User only asked a question (no code touched).
- User explicitly said «без коммита», «не коммить», «пока не пуш».
- Only untracked junk (`debug.log`, `.agents/`, `_bmad/`, exports) — never commit those unless user asks.

## Workflow

### 1. Preflight (parallel)

```text
git status
git diff
git log -3 --oneline
```

### 2. Stage

- Stage **only** intentional app/source/docs changes.
- **Never** stage: `.env`, credentials, `debug.log`, large design dumps unless user requested.
- Typical paths for this project: `client/`, `CHECKLIST.md`, `server/` when relevant.

### 3. Commit message

- One line summary + optional body (English or Russian, match recent `git log` style).
- Prefix: `feat:`, `fix:`, `refactor:` as appropriate.
- Focus on **why**, not file list.

### 4. Author on Windows

If `git commit` fails with «Author identity unknown», use env vars **once** (do not `git config`):

```powershell
$env:GIT_AUTHOR_NAME="Krapuchino"
$env:GIT_AUTHOR_EMAIL="Krapuchino83@gmail.com"
$env:GIT_COMMITTER_NAME="Krapuchino"
$env:GIT_COMMITTER_EMAIL="Krapuchino83@gmail.com"
```

Then retry commit.

### 5. Push

- **Commit** — always (this skill).
- **Push** — only if user said «push», «запуш», «на гит», or asked to publish in the same message.
- Remote: `origin` → `https://github.com/krapuchino83/foodmapNEW.git`

### 6. Tell the user briefly

After success, one short line in Russian:

- commit hash + what was saved
- «На GitHub отправлено» only if pushed
- if nothing to commit — say so, don’t create empty commit

## Checkpoint phrase (optional)

Before new work, you may ask once:

«Проверили последние правки — сохранить в git?»

If user already said «норм» / «ок» — **commit without asking again**.

## Examples

| User message | Action |
|---|---|
| «вроде норм. что дальше?» | Commit session changes, then answer «what’s next» |
| «работает, давай кольца FODMAP» | Commit first, then start rings task |
| «что такое кольца?» | No commit (question only) |
| «коммит и push» | Commit + `git push origin main` |
| «не коммить пока» | Skip |
