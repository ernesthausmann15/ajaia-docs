---
tags: [feature, required]
status: planned
---
# Feature: Document CRUD

Back to [[00 Home]] · Brief: [[Assignment Brief]] · API: [[API Contract]] · Data: [[Data Model]]

## User stories
- As a user, I can click **New document** and land in the editor with an empty doc titled "Untitled document".
- As the owner, I can rename a document by editing the title at the top of the editor.
- As the owner or a shared user, I can edit the content, and it saves automatically.
- As a user, I can reload the page or come back later and see the doc exactly as I left it. See [[Feature - Persistence]].
- As the owner, I can delete a document (with a confirm step). Shared users cannot.

## Behaviour
| Action | Who | Endpoint | Notes |
|---|---|---|---|
| Create | any logged-in user | `POST /api/documents` | title defaults to "Untitled document" |
| List | any logged-in user | `GET /api/documents` | returns `{ owned, shared }` |
| Open | owner or shared user | `GET /api/documents/:id` | 404 if no access |
| Rename | **owner only** | `PATCH /api/documents/:id` `{ title }` | 1–200 chars, trimmed |
| Edit content | owner or shared user | `PATCH /api/documents/:id` `{ content }` | autosave, debounced 1s |
| Delete | **owner only** | `DELETE /api/documents/:id` | cascades shares and attachments |

Permission rules live in one place: [[Access Control Logic]].

## UI details
- Title is an inline text input. Save on blur or Enter. Empty title → show error and revert.
- Save status next to the title: `Saving…` → `Saved` → `Couldn't save. Retrying…`
- Dashboard cards show title, owner name and "last edited" time.

## Acceptance checks
- [ ] Create → type → refresh → content is still there
- [ ] Rename → back to dashboard → new title shows
- [ ] A shared user sees no rename or delete controls, and the API rejects them if called directly
- [ ] Covered by tests in [[Testing Strategy]]
