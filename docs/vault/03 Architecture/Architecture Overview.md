---
tags: [architecture]
---
# Architecture Overview

Back to [[00 Home]] · Stack: [[Tech Stack]] · Repo: [[Repo Folder Structure]]

## One app, one database
```mermaid
flowchart TB
  subgraph Browser
    UI[Next.js pages + React<br/>TipTap editor]
  end
  subgraph Render Web Service
    MW[middleware.ts<br/>login redirect]
    API[Route handlers /api/*<br/>zod validation]
    AC[lib/access.ts<br/>permission checks]
    IMP[lib/import.ts<br/>txt / md / docx to HTML]
    PR[Prisma client]
  end
  subgraph Render Postgres
    DB[(users, documents,<br/>document_shares, attachments)]
  end
  T[Pytest suite] -->|HTTP| API
  UI -->|fetch JSON / multipart| MW --> API
  API --> AC --> PR --> DB
  API --> IMP
```

## Layers and their single job
| Layer | Job | Note |
|---|---|---|
| UI (`app/`, `components/`) | Show data, collect input, autosave | [[Feature - Rich Text Editing]] |
| Route handlers (`app/api/`) | Parse + validate input, call services, map errors | [[API Contract]], [[Validation and Error Handling]] |
| Services (`lib/services/`) | Business rules: create, share, import | keeps routes thin |
| Access (`lib/access.ts`) | The only place that decides who can do what | [[Access Control Logic]] |
| Data (`prisma/`) | Schema, migrations, seed | [[Data Model]], [[Seed Users]] |

## Why this shape
- **One deployable** (Next.js serves pages and API) → one Render service, one URL, no CORS. See [[ADR-001 Next.js Full Stack]].
- **Relational data** (users ↔ documents ↔ shares) fits Postgres. See [[ADR-002 Postgres with Prisma]].
- **Editor JSON stored as-is** → formatting comes back exactly. See [[ADR-003 TipTap JSON as Document Format]].
- **Tests talk HTTP** → they check the real behaviour reviewers will see, whatever the language. See [[ADR-005 Pytest Black-Box API Tests]].

## Request lifecycle (example: Bob edits Alice's doc)
1. Browser `PATCH /api/documents/abc` with the session cookie
2. `requireUser()` → Bob
3. zod parses `{ content, baseUpdatedAt }`
4. `getDocumentForUser(bob, "abc", "edit")` → allowed, because a share row exists
5. Update where `updatedAt = baseUpdatedAt` → 0 rows → `409`; 1 row → `200`
6. The client shows "Saved"
