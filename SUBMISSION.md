# Submission: Ajaia Docs

**Candidate:** Ernest Hausmann · **Role:** AI-Native Full Stack Developer

## Links

- Live app: `https://<your-service>.onrender.com` *(TODO: fill in after deploying; the first load may be slow after idle time)*
- Source: `https://github.com/<you>/ajaia-docs` *(TODO)*
- Walkthrough (Loom, unlisted): see `WALKTHROUGH.txt` *(TODO)*

## Test accounts (password `demo1234`)

- `alice@ajaia.test`: owner of "Welcome to Ajaia Docs" (shared with Bob) and "Alice's Private Notes"
- `bob@ajaia.test`: sees Alice's doc under "Shared with me"; owns "Bob's Meeting Notes" (shared with Alice)
- `carol@ajaia.test`: no shares; use her to confirm access is blocked

**Quick sharing check:** log in as Alice → open any doc → **Share** → `bob@ajaia.test` → log in as Bob → it's under **Shared with me**. As Carol, the same URL shows "Document not found".

## What's included

| File | What it is |
|---|---|
| `README.md` | Features, setup, run, test, deploy |
| `docs/ARCHITECTURE.md` | Architecture, priorities, key decisions and trade-offs |
| `docs/AI_WORKFLOW.md` | AI tools, where they helped, what was changed or rejected, how it was verified |
| `SUBMISSION.md` | This file |
| `WALKTHROUGH.txt` | Video link |
| `tests/` | Pytest API suite (56 tests) + fixtures (`sample.md`, `sample.docx`, `sample.txt`, `sample.pdf`, `bad.exe`, `broken.docx`) |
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
- Empty, loading (skeletons) and error states; mobile layout; 56/56 API tests; lint and typecheck clean

### ⚠️ Not yet verified

- **The live Render deployment**: needs the repo pushed and the Blueprint applied (steps in the README). After that, run `BASE_URL=<url> pytest -v -k sharing` and the quick sharing check.

### ❌ Not built (on purpose)

Real-time co-editing, real auth (sign-up/OAuth/reset), viewer/commenter roles, object storage, images/tables in the editor. See `docs/ARCHITECTURE.md` → *Deliberately not built*.

### Stretch: Export to Markdown

Done on branch `stretch/export-markdown` (`GET /api/documents/:id/export?format=md`, a *Download → Markdown* button, and a round-trip test). The project's rule is to add it only after the Definition of Done passes on the live URL, so it merges after deployment is verified.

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
