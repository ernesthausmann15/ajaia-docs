---
tags: [architecture, api]
---
# API Contract

Back to [[00 Home]] · Errors: [[Validation and Error Handling]] · Permissions: [[Access Control Logic]] · Tests: [[Testing Strategy]]

All routes return JSON (except file downloads). Every route except login and health needs the session cookie, or it returns `401`.
"Access" below: **any** = logged in · **view** = owner or shared · **owner** = owner only.

## Auth → [[Feature - Mock Auth]]
| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/api/auth/login` | `{ email, password }` | `200 { user }` + cookie |
| POST | `/api/auth/logout` | — | `204` |
| GET | `/api/auth/me` | — | `200 { user }` |
| GET | `/api/users` | — | `200 { users: [{id,name,email}] }` (for the share picker) |
| GET | `/api/health` | — | `200 { ok: true, db: "up" }` (no auth; used by Render) |

## Documents → [[Feature - Document CRUD]]
| Method | Path | Access | Body | Success |
|---|---|---|---|---|
| GET | `/api/documents` | any | — | `200 { owned: DocSummary[], shared: DocSummary[] }` |
| POST | `/api/documents` | any | `{ title? }` | `201 { document }` |
| GET | `/api/documents/:id` | view | — | `200 { document, access: "owner" \| "editor" }` |
| PATCH | `/api/documents/:id` | view (content) / owner (title) | `{ title?, content?, baseUpdatedAt? }` | `200 { document }` · `409` on conflict |
| DELETE | `/api/documents/:id` | owner | — | `204` |

`DocSummary = { id, title, updatedAt, owner: {id,name}, sharedCount? }`

## Import and attachments → [[Feature - File Upload and Import]]
| Method | Path | Access | Body | Success |
|---|---|---|---|---|
| POST | `/api/documents/import` | any | multipart `file` | `201 { document }` |
| POST | `/api/documents/:id/import` | view | multipart `file` | `200 { html }` |
| GET | `/api/documents/:id/attachments` | view | — | `200 { attachments: [...] }` (no file data) |
| POST | `/api/documents/:id/attachments` | view | multipart `file` | `201 { attachment }` |
| GET | `/api/attachments/:id` | view on parent doc | — | file stream + `Content-Disposition` |
| DELETE | `/api/attachments/:id` | uploader or owner | — | `204` |

## Sharing → [[Feature - Sharing]]
| Method | Path | Access | Body | Success |
|---|---|---|---|---|
| GET | `/api/documents/:id/shares` | owner | — | `200 { shares: [{userId,name,email,role}] }` |
| POST | `/api/documents/:id/shares` | owner | `{ email }` | `201 { share }` |
| DELETE | `/api/documents/:id/shares/:userId` | owner | — | `204` |

## Stretch → [[Stretch - Export to Markdown]]
| Method | Path | Access | Body | Success |
|---|---|---|---|---|
| GET | `/api/documents/:id/export?format=md` | view | — | `text/markdown` download |
