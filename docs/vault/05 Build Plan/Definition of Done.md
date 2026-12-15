---
tags: [plan, quality]
---
# Definition of Done

Back to [[00 Home]] · Plan: [[Build Phases]] · Criteria: [[Evaluation Criteria]]

The required slice is **done** when every box is ticked **on the live Render URL**, not just locally.

## Product
- [ ] Log in and out as any of the [[Seed Users]]
- [ ] Create, rename, edit, autosave, reopen, delete → [[Feature - Document CRUD]]
- [ ] Bold, italic, underline, H1–H3, both list types; still there after refresh → [[Feature - Rich Text Editing]]
- [ ] Upload .txt / .md / .docx as a new doc; import into an existing doc; attach and download → [[Feature - File Upload and Import]]
- [ ] Share, unshare, owned vs shared shown clearly, stranger gets 404 → [[Feature - Sharing]]

## Engineering
- [ ] Every route: zod + `withErrors` + access helper → [[Validation and Error Handling]]
- [ ] `npm run lint`, `npm run typecheck` pass with no errors
- [ ] `pytest -v` passes locally **and** the sharing test passes against the live URL → [[Testing Strategy]]
- [ ] Fresh clone + README steps work on a clean machine → [[Local Setup and Run]]
- [ ] No secrets in the repo

## Delivery
- [ ] Every item in [[Submission Checklist]] exists
- [ ] [[Status - Working vs Incomplete]] is honest and current

Only after all of this: [[Stretch - Export to Markdown]].
