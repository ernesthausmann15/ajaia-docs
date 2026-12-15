---
tags: [deliverables, template]
---
# README Template

Back to [[00 Home]] · Copy everything below the line into the repo's `README.md`. Source: [[Local Setup and Run]], [[Seed Users]]

---

# Ajaia Docs

A lightweight collaborative document editor: rich text editing, file import and attachments, and simple owner-based sharing.

**Live:** https://<name>.onrender.com · **Walkthrough:** <Loom link>

> The first load may take a moment if the server has been idle.

## Demo accounts (password: `demo1234`)
| User | Email | Use it to |
|---|---|---|
| Alice | alice@ajaia.test | Own and share documents |
| Bob | bob@ajaia.test | See documents shared with him |
| Carol | carol@ajaia.test | See that unshared documents stay hidden |

## Features
- Create, rename, edit, autosave, reopen and delete documents
- Bold, italic, underline, H1–H3, bulleted and numbered lists
- Upload .txt / .md / .docx as a new document, import into an existing one, attach files
- Share by email; "My documents" vs "Shared with me"

## Tech
Next.js (App Router) + TypeScript · PostgreSQL + Prisma · TipTap · zod · Pytest · Render

## Run locally
<paste the steps from Local Setup and Run>

## Tests
<paste the "How to run" block from Testing Strategy>

## Docs
- [Architecture](docs/ARCHITECTURE.md)
- [AI workflow](docs/AI_WORKFLOW.md)
- [Submission contents](SUBMISSION.md)
