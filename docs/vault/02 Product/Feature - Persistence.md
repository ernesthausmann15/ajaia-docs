---
tags: [feature, required, data]
status: planned
---
# Feature: Persistence

Back to [[00 Home]] · DB: [[ADR-002 Postgres with Prisma]] · Format: [[ADR-003 TipTap JSON as Document Format]] · Schema: [[Data Model]]

## What must be true
- Documents survive a refresh, a server restart and a redeploy (they live in Render Postgres, not in memory).
- Formatting is kept exactly, because we store the editor's own JSON, not plain text.
- Sharing is stored as rows in `DocumentShare`, so it can be shown live.

## Save flow
```
type in editor → onUpdate → debounce 1s → PATCH /api/documents/:id
  body: { content, baseUpdatedAt }
  ← 200 { updatedAt }      → status "Saved"
  ← 409 CONFLICT           → banner "This doc changed elsewhere. Reload to see the latest."
  ← network error          → status "Couldn't save. Retrying…" (retry with backoff, 3 tries)
```

## Conflict handling (light, on purpose)
No real-time co-editing (see [[Scope and Non-Goals]]). Instead we use **optimistic concurrency**: the client sends the `updatedAt` it last saw. If the row has changed since then, the server returns `409` instead of silently overwriting the other person's work. This is a small piece of code that shows we thought about two people editing at once.

## Acceptance checks
- [ ] Refresh after typing → same content and formatting
- [ ] Two browser windows (Alice and Bob) edit the same doc → the second save gets a 409 and a clear message
- [ ] Redeploy on Render → data still there
