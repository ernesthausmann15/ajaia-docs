---
tags: [ai-workflow, quality]
---
# Verification Log

Back to [[00 Home]] · Feeds [[AI Workflow Note Template]] · Tests: [[Testing Strategy]] · Finish line: [[Definition of Done]]

## Automated
| Date | Command | Where | Result |
|---|---|---|---|
| 2026-12-15 | `npm run lint && npm run typecheck` | local | ✅ 0 errors, 0 warnings |
| 2026-12-15 | `npm run build` | local | ✅ compiled, all routes dynamic as expected |
| 2026-12-15 | `pytest -v` against `next start` (production build) | local | ✅ 56 passed (auth 13, documents 14, sharing 8, uploads 21) |
| 2026-12-15 | Fresh `git clone` → `npm ci` → `prisma migrate deploy` → seed → build → start → `pytest` | local, empty DB | ✅ 55 passed (before the open-redirect test was added) |
| 2026-12-15 | `npm run db:seed` twice | local | ✅ same 3 users, 3 docs, 2 shares (idempotent) |
| 2026-12-15 | `BASE_URL=https://ajaia-docs-xd7c.onrender.com pytest -v -k sharing` | production | ✅ 8 passed |
| 2026-12-15 | `BASE_URL=https://ajaia-docs-xd7c.onrender.com pytest` (full suite) | production | ✅ 56 passed (after allowing the Cloudflare edge block on `../../etc/notes.txt`) |
| 2026-12-15 | `pytest -v` on `stretch/export-markdown` | local | ✅ 62 passed (+6 export tests) |
| 2026-12-15 | `BASE_URL=https://ajaia-docs-xd7c.onrender.com pytest` after merging the stretch | production | ✅ 62 passed |

## Manual (scripted headless Chromium, local production build)
| Flow | Checked | Notes |
|---|---|---|
| Login / logout, all three users | [x] | Wrong password and unknown email show the same message; `?next=` deep link works |
| Create → format → refresh | [x] | Toolbar + Ctrl+B/I/U + Ctrl+Alt+3 + `# `/`- `/`1. ` shortcuts; HTML identical after reload; active states correct |
| Rename, delete (owner), blocked for Bob | [x] | Bob sees no title input, Share or Delete; API returns 403 |
| Upload .txt / .md / .docx | [x] | Title = file name; headings, lists, bold/italic/underline kept |
| Import into existing doc | [x] | Inserted at the cursor, old content kept, Ctrl+Z removes it |
| Attach + download | [x] | PDF downloads with the same name and bytes |
| Bad file type and size errors | [x] | `.exe`, binary renamed `.md`, 6 MB file → clear red toasts |
| Share → Bob sees and edits → Carol 404 → revoke | [x] | Bob editing during revoke gets "You no longer have access" |
| Two windows editing → 409 message | [x] | Banner with Reload / Keep my version |
| Keyboard-only editing | [x] | New doc focuses the editor; Shift+Tab reaches the toolbar; shortcuts work |
| Mobile (390 px) | [x] | No horizontal scroll; toolbar wraps |
| Same flows on the live URL | [x] | Human logged in with demo accounts; full API suite green against production |

## Code review checks
- [x] Every route uses `withErrors` + zod → [[Validation and Error Handling]]
- [x] No `ownerId` comparisons outside `lib/access.ts` (`grep -rn "ownerId" app/api` → nothing)
- [x] Attachment list queries don't select `data` (only the download does)
- [x] No secrets committed (`.env` is ignored; `.env.example` has placeholders only)
