# Architecture

## Summary

One Next.js app (UI + API) on Render, backed by Render Postgres. Documents are stored as TipTap JSON, sharing is a join table, and every permission check goes through one helper (`lib/access.ts`).

## Diagram

```mermaid
flowchart TB
  subgraph Browser
    UI[Next.js pages + React<br/>TipTap editor, autosave]
  end
  subgraph "Render Web Service (Next.js)"
    PX[proxy.ts<br/>login redirect]
    API[Route handlers /api/*<br/>withErrors + zod]
    AC[lib/access.ts<br/>the only permission check]
    SV[lib/services/*<br/>documents, shares, attachments]
    IMP[lib/import.ts<br/>txt / md / docx → sanitized HTML → TipTap JSON]
    PR[Prisma client]
  end
  subgraph "Render Postgres"
    DB[(User, Document,<br/>DocumentShare, Attachment)]
  end
  T[Pytest suite] -->|HTTP| API
  UI -->|fetch JSON / multipart| API
  UI --> PX
  API --> AC --> PR --> DB
  API --> SV --> PR
  API --> IMP
```

Every route has the same shape: `withErrors` → `requireUser` → zod parse → `getDocumentForUser(user, id, need)` → service call. No route compares owner ids itself (`grep -rn ownerId app/api` is empty).

## What I prioritized and why

1. **A complete core slice over breadth.** Every required capability works end to end: create/rename/edit/autosave/delete, the five formats, the three upload actions, sharing, persistence. Optional features waited until that was done (see *Stretch* below).
2. **Correct access control.** One helper, one rule table:

   | need | owner | shared user | anyone else |
   |---|---|---|---|
   | `view` / `edit` (open, edit content, import, attach) | ✅ | ✅ | 404 |
   | `manage` (rename, share, unshare, delete) | ✅ | 403 | 404 |

   Strangers get **404, not 403**, so the API never confirms that a document exists. Shared users get 403 for owner-only actions, because they can already see the document. Attachments inherit access from their document; deleting one is allowed for the owner or the uploader. The main automated test (`tests/test_sharing.py`) walks through this whole table.
3. **Exact formatting persistence.** The editor's JSON is stored as-is in a `jsonb` column. On save it is checked twice: zod (shape, allowed node and mark types, ≤ 1 MB) and the real ProseMirror schema built from the same extension list the browser uses (`Node.fromJSON(schema, json).check()`). Anything saved is guaranteed to open again.
4. **No lost work without a warning.** Saves send `baseUpdatedAt`. The update runs `WHERE id = ? AND updatedAt = ?`; zero rows means someone else saved first → `409 CONFLICT` → the editor stops autosaving and offers *Reload* or *Keep my version*. All writes from one tab go through one queue, so a rename and a content save can never race into a false conflict. Network errors and 5xx retry with backoff (1 s, 2 s, 4 s).
5. **Safe file handling.** Uploads are checked by extension **and** content (UTF-8 for text, `PK` zip signature for `.docx`, magic bytes for PDF/PNG/JPEG), limited to 5 MB, and imported HTML is sanitized down to exactly the tags the editor supports. Downloads are always `Content-Disposition: attachment` with `nosniff`.
6. **Reviewer experience.** Demo-account buttons on the login page, seeded owned/shared/private documents, clear empty, loading and error states, and one error shape (`{ error: { code, message, details? } }`) that the UI shows as-is.

## Key decisions

| Decision | Why | Trade-off |
|---|---|---|
| Next.js full stack (ADR-001) | One deployable, one URL, no CORS, shared TS types | API is tied to Next; business logic sits in `lib/services/` so it could move |
| Postgres + Prisma (ADR-002) | Relational sharing, unique `(documentId, userId)` constraint, `jsonb` | Migration step on deploy. Prisma **6.19** was pinned: Prisma 7 drops `url` in the datasource block that the spec's schema uses, and npm's `latest` tag pointed at an 8.0 release candidate |
| TipTap JSON (ADR-003) | Exact reload, validated on the server, converts to HTML/Markdown later | Tied to TipTap; one shared extension list (`lib/editor-schema.ts`) keeps client and server in sync |
| Signed-cookie mock auth (ADR-004) | One ~90-line file (`lib/session.ts`), behaves like real auth (httpOnly, SameSite=Lax, HMAC-signed, Secure on HTTPS in production) | No expiry or server-side revocation; clearly a mock |
| Pytest over HTTP (ADR-005) | Tests the real routes, cookies, database and access rules; the same suite smoke-tests production | Needs the app running; no React unit tests. The risky logic (access, validation, import) is covered through the API |
| Render Blueprint (ADR-006) | Push-to-deploy, infra in the repo | Free tier sleeps; seed must be idempotent (it is: upserts, never overwrites documents) |
| Attachments in Postgres (ADR-007) | No extra service or secrets; cascades with the document | Not for big files; list queries never select the `data` column |

## Deliberately not built

Real-time co-editing (CRDT/WebSockets), real auth (sign-up, OAuth, password reset), viewer/commenter roles, object storage, images/tables/fonts in the editor. Reasons are in [`docs/vault/01 Brief/Scope and Non-Goals.md`](vault/01%20Brief/Scope%20and%20Non-Goals.md). The data model leaves room for the most likely next step: `DocumentShare.role` already has a `VIEWER` value, and `view` vs `edit` are separate `need` levels in `lib/access.ts`.

## Stretch

**Export to Markdown** (the one optional item): `GET /api/documents/:id/export?format=md` → TipTap JSON → HTML (`@tiptap/html`, same extensions) → Markdown (`turndown`, with a rule for tight lists). Markdown has no underline, so `<u>` is kept as inline HTML, which our own `.md` import turns back into underline, so the round trip is lossless. The editor saves pending edits before downloading. It was built on a separate branch and merged only after the required slice passed the Definition of Done, as the spec requires.

## What I would do next (2–4 hours)

1. **Viewer role** (~1 h): use `ShareRole.VIEWER`, make `need === "edit"` reject viewers in `lib/access.ts`, read-only editor mode, role picker in the share dialog.
2. **Attachments to S3/R2** with pre-signed URLs (~1 h): keep only metadata in Postgres.
3. **Presence indicator** ("Bob is viewing", polling every 10 s) (~1 h). This also makes 409 conflicts rarer.
4. **Playwright end-to-end test** of the sharing flow in the browser (~1 h). I ran these flows with a scripted headless browser while building, but did not add the scripts to the repo.
5. **Session expiry and login rate limiting** (~30 min).
