---
tags: [engineering, data, demo]
---
# Seed Users

Back to [[00 Home]] · Auth: [[Feature - Mock Auth]] · Sharing: [[Feature - Sharing]]

| Name | Email | Password | Role in the demo |
|---|---|---|---|
| Alice Owner | `alice@ajaia.test` | `demo1234` | Owns documents and shares them |
| Bob Collaborator | `bob@ajaia.test` | `demo1234` | Receives a share |
| Carol Outsider | `carol@ajaia.test` | `demo1234` | Has no access (shows the 404 case) |

## Seeded documents
| Title | Owner | Shared with | Shows |
|---|---|---|---|
| Welcome to Ajaia Docs | Alice | Bob | Formatting examples: H1, H2, bold, italic, underline, both list types |
| Alice's Private Notes | Alice | — | Owned and not shared |
| Bob's Meeting Notes | Bob | Alice | Alice sees it under **Shared with me** |

## `prisma/seed.ts` rules
- Use `upsert` on email and on a fixed document id, so it can run on every deploy. See [[Deployment - Render]].
- Hash `DEMO_PASSWORD` with bcryptjs.
- Don't overwrite documents that already exist (reviewers' edits stay put).

These accounts go into [[SUBMISSION Template]] and [[README Template]].
