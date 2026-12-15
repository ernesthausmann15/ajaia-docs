---
tags: [deliverables, video]
---
# Walkthrough Video Script (Loom)

Back to [[00 Home]] · Flows: [[User Flows]] · Hard limit: **3–5 minutes**. Target **4:30** so there is buffer.

Everything shown runs on the live URL: https://ajaia-docs-xd7c.onrender.com

## Before recording
- Wake the Render app 2–3 minutes before (open `/api/health`).
- Browser profile 1: logged in as **Alice** on the dashboard. Profile 2: logged in as **Bob**. Profile 3 (or private window): **Carol**, logged in.
- Have `tests/fixtures/sample.md` and `sample.docx` easy to reach in the file picker.
- Terminal ready with the production test run already finished (`BASE_URL=https://ajaia-docs-xd7c.onrender.com pytest -q` → 62 passed), so you only show the result.
- Editor tab open on `lib/access.ts`.

## Script
| Time | Show | Say (short) |
|---|---|---|
| 0:00–0:20 | Login page on the live URL | "Ajaia Docs: a small collaborative editor. Next.js and TypeScript, Postgres with Prisma, TipTap, deployed on Render. Everything here is the live build." |
| 0:20–1:10 | Alice: **New document** → rename → H1, bold, underline, a bulleted list → "Saved" → **refresh** | "Autosave after one second. I store the editor's JSON, not HTML, so formatting comes back exactly, and the server validates it against the same schema the editor uses." |
| 1:10–1:50 | Dashboard **Upload file → new document** with `sample.md` (headings appear) → in a doc, **Import** `sample.docx` at the cursor → **Attachments** → quickly try a `.exe` (red error) | "Three separate upload actions: new doc, import at the cursor (undoable), and attach. Files are checked by extension and content, max 5 MB, and imported HTML is sanitized." |
| 1:50–2:50 | Alice **Share** → `bob@ajaia.test` → switch to Bob: **Shared with me**, edit → switch to Carol: paste the URL → "Document not found" → Alice **Remove** Bob | "One owner; the owner shares by email. Shared users can edit but not rename, share or delete. A stranger gets a 404, not a 403, so we don't even confirm the document exists." |
| 2:50–3:30 | `lib/access.ts` (the rule table comment + `getDocumentForUser`) | "Every route calls this one function; no route checks ownership itself. Two people saving at once get a 409 instead of silently overwriting each other." |
| 3:30–3:55 | Terminal: **62 passed** against production; click **Download → Markdown** in the editor | "Pytest calls the live API over HTTP: auth, CRUD, sharing, uploads. The key test walks through the whole access table. Export to Markdown was the one stretch item." |
| 3:55–4:30 | `docs/vault` (Obsidian graph or folder) → `docs/AI_WORKFLOW.md` changed/rejected table | "I wrote the spec first, with scope, ADRs and the API contract, and Claude Code built from it phase by phase. I verified every phase with tests and browser runs, and logged what was changed: for example the Secure-cookie fix for HTTPS and an open-redirect hole caught in review. Next would be a viewer role and S3 attachments." |

## If you're running long, cut in this order
1. The `.exe` error (keep only the import).
2. The Markdown download.
3. The code view (say the access sentence over the sharing demo instead).

## Tips
- Don't narrate typing; type a few words and move on.
- Save the Loom as **unlisted** and open the link in a private window to check that it plays.
