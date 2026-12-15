# Submission: Ajaia Docs

**Candidate:** Ernest Hausmann · **Role:** AI-Native Full Stack Developer

## 1. Materials (Google Drive folder)

Everything is in one Google Drive folder: this file, the README, the architecture and AI workflow notes, screenshots, a zip of the source, and the walkthrough link. The same files are in the GitHub repo: https://github.com/ernesthausmann15/ajaia-docs

Walkthrough video (Loom, under 5 minutes): https://www.loom.com/share/bb2ebefdd5d84913b72c40c6efad6662

## 2. Live deployment

**https://ajaia-docs-xd7c.onrender.com**

It runs on Render's free tier, which sleeps when idle, so the first load can take up to a minute. Health check: https://ajaia-docs-xd7c.onrender.com/api/health

## 3. Test accounts for the sharing flows (password for all: `demo1234`)

The login page has one-click **Demo accounts** buttons that fill these in.

| User | Email | Seeded state |
|---|---|---|
| Alice | `alice@ajaia.test` | Owns "Welcome to Ajaia Docs" (shared with Bob) and "Alice's Private Notes" (not shared) |
| Bob | `bob@ajaia.test` | Sees Alice's doc under **Shared with me**; owns "Bob's Meeting Notes" (shared with Alice) |
| Carol | `carol@ajaia.test` | No shares: use her to confirm access is blocked |

**Sharing check (about 2 minutes):**
1. As **Alice**: **New document** → type something → **Share** → `bob@ajaia.test` → **Share**.
2. As **Bob** (log out, or use another browser): the doc is under **Shared with me**. Open it and edit it; there's no Rename, Share or Delete for Bob.
3. As **Carol**: paste the document's URL → "Document not found or you don't have access".
4. As **Alice**: **Share** → **Remove** next to Bob. Bob reloads → he no longer has access.

## 4. Run locally

Full steps are in [`README.md` → Run locally](README.md#run-locally). In short (needs Node 22, Docker, Python 3.10+):

```bash
git clone https://github.com/ernesthausmann15/ajaia-docs.git && cd ajaia-docs
cp .env.example .env
docker run -d --name ajaia-pg -p 5432:5432 -e POSTGRES_USER=ajaia -e POSTGRES_PASSWORD=ajaia -e POSTGRES_DB=ajaia postgres:16
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev                        # http://localhost:3000

# tests (second terminal, app running)
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest -v                          # 62 tests
```

## What's included

| File | What it is |
|---|---|
| `README.md` | Features, setup, run, test, deploy |
| `docs/ARCHITECTURE.md` | Architecture, priorities, key decisions and trade-offs |
| `docs/AI_WORKFLOW.md` | AI tools, where they helped, what was changed or rejected, how it was verified |
| `SUBMISSION.md` | This file |
| `WALKTHROUGH.txt` | Video link (3–5 minutes) |
| `tests/` | Pytest API suite (62 tests) + fixtures (`sample.md`, `sample.docx`, `sample.txt`, `sample.pdf`, `bad.exe`, `broken.docx`) |
| `screenshots/` | Login, dashboards (Alice and Bob), editor, share dialog, attachments, the 404 a stranger sees |
| `docs/vault/` | The Obsidian spec the app was built from (scope, ADRs, API contract, build log) |
| `.github/workflows/ci.yml` | Lint, typecheck, build and the Pytest suite against Postgres on every push |
| `render.yaml` | Render Blueprint (web service + Postgres) |

## Status

### ✅ Working end to end (verified locally on a production build, and from a fresh clone)

- Login/logout as the three seeded users; demo-account buttons; deep links return you to the page after login
- Create, rename (owner), edit, autosave with status (`Saving…` / `Saved` / `Couldn't save. Retrying…`), reopen, delete with confirmation (owner)
- Bold, italic, underline, H1–H3, bulleted and numbered lists, undo/redo; toolbar active states; keyboard and Markdown shortcuts; identical after refresh
- Upload `.txt` / `.md` / `.docx` → new document; import into an open document at the cursor (undoable); attach and download files; clear errors for wrong type (by extension and content), over 5 MB, empty and broken files
- Share by email, remove access; **My documents** vs **Shared with me** with badges; "Shared with you by …" banner; strangers get 404; shared users get 403 on owner-only actions
- Conflict detection: two people saving from stale copies → `409` and a banner with *Reload* / *Keep my version*
- Empty, loading (skeletons) and error states; mobile layout; 62/62 API tests; lint and typecheck clean

### ✅ Live deployment verified

- Deployed on Render from `render.yaml`; `/api/health` → `{"ok":true,"db":"up"}`; logged in with the demo accounts.
- The full API suite passes against production: `BASE_URL=https://ajaia-docs-xd7c.onrender.com pytest` → 62 passed (including the Markdown export). The session cookie is `Secure; HttpOnly; SameSite=lax` over HTTPS.
- Render's edge firewall (Cloudflare) also blocks path-traversal file names like `../../etc/notes.txt` before they reach the app; the app cleans them itself too (tested locally).

### ❌ Not built (on purpose)

Real-time co-editing, real auth (sign-up/OAuth/reset), viewer/commenter roles, object storage, images/tables in the editor. See `docs/ARCHITECTURE.md` → *Deliberately not built*.

### Stretch: Export to Markdown

Done: **Download → Markdown (.md)** in the editor (`GET /api/documents/:id/export?format=md`). Import `sample.md` → export → headings, lists, bold and italic intact; underline survives too (kept as `<u>`). Covered by `tests/test_export.py`.

### Next 2–4 hours

1. Viewer role: `ShareRole.VIEWER` already exists; read-only editor + one check in `lib/access.ts` (~1 h)
2. Attachments to S3/R2 with pre-signed URLs (~1 h)
3. Presence indicator ("Bob is viewing"), polling every 10 s (~1 h)
4. Playwright end-to-end test of the sharing flow in the browser (~1 h)
5. Session expiry and login rate limiting (~30 min)

### Known limitations

- Last save wins only after an explicit choice: a stale save gets a 409 instead of merging. There is no live co-editing.
- A rename also counts as a change for the conflict check, so a collaborator who is typing while the owner renames will see the conflict banner.
- The seed runs on every server start (idempotent), so if the reviewer removes Bob from the *seeded* "Welcome" document, the share comes back after a restart. Documents you create yourself are never touched.
- Free-tier Render instances sleep when idle, and free Render Postgres databases have time limits.
