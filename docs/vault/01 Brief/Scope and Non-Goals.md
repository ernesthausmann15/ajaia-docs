---
tags: [brief, scope]
---
# Scope and Non-Goals

Back to [[00 Home]] · Source: [[Assignment Brief]]

## In scope (must ship)
- [x] Login as a seeded user (mock auth) → [[Feature - Mock Auth]]
- [x] Dashboard with **My documents** and **Shared with me** as separate sections → [[Feature - Sharing]]
- [x] Create, rename, edit, autosave, reopen, delete (owner only) → [[Feature - Document CRUD]]
- [x] Bold, italic, underline, H1–H3, bulleted and numbered lists → [[Feature - Rich Text Editing]]
- [x] Upload `.txt` / `.md` / `.docx` to create a new document → [[Feature - File Upload and Import]]
- [x] Import a file into an existing document (inserted at the cursor)
- [x] Attach any allowed file to a document and download it again
- [x] Owner shares with another user by email; owner can remove access
- [x] Data kept in Postgres → [[Feature - Persistence]]
- [x] zod validation and one consistent error shape → [[Validation and Error Handling]]
- [x] Pytest API suite covering auth, CRUD, sharing and upload validation → [[Testing Strategy]]
- [x] Live on Render, source on GitHub → [[Deployment - Render]]

## Stretch (only one, only after [[Definition of Done]])
- [ ] [[Stretch - Export to Markdown]]

## Out of scope on purpose
| Not building | Why |
|---|---|
| Real-time co-editing (CRDT / WebSockets) | Large and risky in the time available. Last save wins, with a conflict check. See [[Feature - Persistence]]. |
| Real auth (OAuth, sign-up, password reset) | The brief allows mock auth. See [[ADR-004 Mock Auth with Signed Cookie]]. |
| Fine-grained roles (viewer/commenter) | Basic access is enough. A `role` column exists so it can be added later. See [[Data Model]]. |
| Object storage (S3) for attachments | Postgres `bytea` with a size limit is simpler for a demo. See [[ADR-007 Attachments Stored in Postgres]]. |
| Images, tables, fonts, colors in the editor | Not required; adds UI and storage complexity. |
| Pixel-perfect Google Docs look | The brief says this is not required. |

## Trade-off principle
> Finish the required slice end to end, deploy it early, then improve. Anything unfinished goes in [[Status - Working vs Incomplete]] with what we would build in another 2–4 hours.
