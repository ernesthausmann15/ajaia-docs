---
tags: [plan, quality]
---
# Definition of Done

Back to [[00 Home]] · Plan: [[Build Phases]] · Criteria: [[Evaluation Criteria]]

The required slice is **done** when every box is ticked **on the live Render URL**, not just locally.

> [!info] Status 2026-12-15
> Every product and engineering item is verified locally, from a fresh clone, and on the live URL (https://ajaia-docs-xd7c.onrender.com). Remaining: the Loom video and the Drive folder (human).

## Product
- [x] Log in and out as any of the [[Seed Users]]
- [x] Create, rename, edit, autosave, reopen, delete → [[Feature - Document CRUD]]
- [x] Bold, italic, underline, H1–H3, both list types; still there after refresh → [[Feature - Rich Text Editing]]
- [x] Upload .txt / .md / .docx as a new doc; import into an existing doc; attach and download → [[Feature - File Upload and Import]]
- [x] Share, unshare, owned vs shared shown clearly, stranger gets 404 → [[Feature - Sharing]]

## Engineering
- [x] Every route: zod + `withErrors` + access helper → [[Validation and Error Handling]]
- [x] `npm run lint`, `npm run typecheck` pass with no errors
- [x] `pytest -v` passes locally (56/56) → [[Testing Strategy]]
- [x] the sharing test passes against the live URL (full suite: 62 passed after the stretch merge)
- [x] Fresh clone + README steps work on a clean machine → [[Local Setup and Run]]
- [x] No secrets in the repo

## Delivery
- [ ] Every item in [[Submission Checklist]] exists (live URL, Loom link and Drive folder are the human's steps)
- [x] [[Status - Working vs Incomplete]] is honest and current

Only after all of this: [[Stretch - Export to Markdown]].
