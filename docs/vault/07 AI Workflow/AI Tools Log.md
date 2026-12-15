---
tags: [ai-workflow, log]
---
# AI Tools Log

Back to [[00 Home]] · Feeds [[AI Workflow Note Template]] · Rules: [[Claude Code Instructions]]

Add one row per phase or per meaningful AI task. Short is fine.

| Date | Phase | Tool | Task | Time saved / outcome |
|---|---|---|---|---|
| 2026-12-15 | Planning | Claude | Turned the brief into this vault: scope, ADRs, API contract, test plan | Spec done before any code |
| 2026-12-15 | Phase 0 | Claude Code (Opus 5.5) | Scaffolded Next.js 16 + Tailwind, Prisma schema from Data Model, first migration, `withErrors`, `/api/health`, `render.yaml` | Build + health check green locally in minutes. Caught: npm `latest` Prisma tag was an RC → pinned 6.19.3; a registry glitch (`@babel/helpers@^7.29.20` missing) → npm override |
| 2026-12-15 | Phase 1 | Claude Code | Idempotent seed, signed-cookie session, login/logout/me/users routes, `proxy.ts`, login page with demo buttons, Pytest setup + `test_auth.py` | 11 auth tests. Found and fixed: Secure cookie broke http production builds/CI; stale-cookie redirect loop |
| 2026-12-15 | Phase 2 | Claude Code | `lib/access.ts` (verbatim from the rule table), document routes, ProseMirror schema check, dashboard, TipTap editor, toolbar, autosave queue with retry and 409 handling, `test_documents.py` | Browser run: format → refresh → identical HTML. Added Inter font after screenshots showed missing bold |
| 2026-12-15 | Phase 3 | Claude Code | Share service/routes, share dialog, badges, shared banner, `test_sharing.py` (the key test) | Full Alice/Bob/Carol demo + revoke-while-editing verified in two browser contexts |
| 2026-12-15 | Phase 4 | Claude Code | `lib/uploads.ts` (extension + content checks), `lib/import.ts` (txt/md/docx → sanitized HTML → TipTap JSON), import/attachment routes and UI, fixtures, `test_uploads.py` | 21 upload tests passed first run; mammoth underline needed a style map |
| 2026-12-15 | Phase 5 | Claude Code | Route audit (withErrors + zod + access), 404 page, favicon, security headers, mobile and keyboard checks, CI workflow, fresh-clone run | 55/55 tests from a fresh clone on an empty DB |
| 2026-12-15 | Phase 6 | Claude Code | README, ARCHITECTURE.md, AI_WORKFLOW.md, SUBMISSION.md, screenshots, vault logs | Docs written from the real logs, not from templates |
| 2026-12-15 | Phase 7 | Claude Code | Export to Markdown on branch `stretch/export-markdown` | Held off `main` until the live DoD is verified (CLAUDE.md rule) |

See also [[Changed or Rejected AI Output]], [[Verification Log]].
