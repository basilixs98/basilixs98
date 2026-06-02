# Project: basilixs98

## Stack
- Next.js 15 (App Router), React 19, TypeScript
- Prisma ORM, PostCSS, Tailwind CSS
- ESLint for linting

## Commands
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — run ESLint
- `npx prisma generate` — generate Prisma client
- `npx prisma db push` — push schema to database

## Conventions
- App Router: pages in `src/app/`, components in `src/components/`
- Server Components by default, `"use client"` only when needed
- Prisma schema in `prisma/schema.prisma`

---

# Universal Rules (apply to all tasks)

## Token Economy
- Start with /plan for any task touching more than 1 file.
- Delegate file exploration (grep, glob, multi-file reads) to subagents — keep main context clean.
- Read only the lines you need, never full files unless under 100 lines.
- /compact with a specific hint at ~50% context. Never rely on auto-compaction.
- Use /fast for simple tasks (renaming, formatting, small fixes).
- Produce concise output. No filler phrases, no restating the question.

## Quality Gate (run mentally before declaring "done")
- Tests pass (run them, don't assume).
- Linter clean (run it, don't assume).
- No secrets or credentials in code.
- No regressions in existing functionality.
- If a fix fails 3 times, stop and ask for guidance instead of spiraling.

## Code Principles
- No comments unless the WHY is non-obvious.
- No premature abstractions — 3 similar lines > a fragile helper.
- No backwards-compatibility hacks (unused vars, re-exports, "removed" comments).
- Edit existing files, don't create new ones unless necessary.
- Validate only at system boundaries (user input, external APIs).
- Check OWASP top 10 on every exposed endpoint.

## Git
- Small PRs (100-200 lines), one feature per PR.
- Commit message = why, not what. The diff shows the what.
- Never push to main directly.
- Vertical slices (DB + service + UI together), not horizontal layers.

## Debugging Protocol
- Scope the problem before touching code.
- Reproduce first, then diagnose, then fix.
- Rewind before failed attempts rather than patching on top of mistakes.
