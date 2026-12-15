---
tags: [deliverables, status]
---
# Status: Working vs Incomplete

Back to [[00 Home]] · Update this as you build. It goes into [[SUBMISSION Template]] and [[Architecture Note Template]].

## ✅ Working end to end (local production build + fresh clone)
- [x] Login/logout as the three [[Seed Users]], demo-account buttons, deep-link return
- [x] Create, rename, edit, autosave, reopen, delete → [[Feature - Document CRUD]]
- [x] Bold, italic, underline, H1–H3, both list types, undo/redo; same after refresh → [[Feature - Rich Text Editing]]
- [x] Upload .txt / .md / .docx as a new doc; import at cursor; attach and download → [[Feature - File Upload and Import]]
- [x] Share, unshare, owned vs shared, stranger gets 404 → [[Feature - Sharing]]
- [x] 409 conflict detection with a clear banner → [[Feature - Persistence]]
- [x] 55 Pytest API tests, lint and typecheck clean, CI workflow

## ⚠️ Partial
- [x] **Live Render deployment**: https://ajaia-docs-xd7c.onrender.com; full API suite green against production

## ❌ Not built (on purpose) → [[Scope and Non-Goals]]
- Real-time co-editing
- Real auth
- Viewer/commenter roles
- Object storage for attachments

## Stretch
- [x] [[Stretch - Export to Markdown]]: Download → Markdown (.md); round trip tested (`tests/test_export.py`); browser check confirms pending edits are saved before download

## Next 2–4 hours
1. **Viewer role**: the `ShareRole.VIEWER` column already exists; add a read-only editor mode and one `need === "edit"` check in [[Access Control Logic]] (about 1h)
2. **Attachments to S3/R2** with pre-signed URLs → [[ADR-007 Attachments Stored in Postgres]] (about 1h)
3. **Presence indicator** ("Bob is viewing"), polling every 10s (about 1h)
4. Playwright end-to-end test of the sharing flow in the UI (about 1h)
5. Session expiry and login rate limiting (about 30m)

## Known limitations
- A rename counts as a change for the conflict check, so a collaborator typing during a rename sees the 409 banner.
- The seed runs on every start (idempotent): removing Bob from the *seeded* Welcome doc is undone after a restart. User-created docs are never touched.
