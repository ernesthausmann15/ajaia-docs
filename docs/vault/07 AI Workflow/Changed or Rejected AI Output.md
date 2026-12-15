---
tags: [ai-workflow, log]
---
# Changed or Rejected AI Output

Back to [[00 Home]] · Feeds [[AI Workflow Note Template]]

Reviewers care most about this note: it shows judgment. Write down every time you overrode the AI.

| Date | What the AI produced | Changed / Rejected | Why | Link |
|---|---|---|---|---|
| 2026-12-15 | Brief listed a ".x" upload type | Changed → `.docx` | Most likely meaning for a document editor; flagged in the brief note | [[Assignment Brief]] |
| 2026-12-15 | npm `latest` for Prisma = 8.0 RC; Prisma 7 removes `url = env()` from the datasource | Changed → pinned Prisma 6.19.3 | Stable and matches the spec's schema exactly | [[ADR-002 Postgres with Prisma]] |
| 2026-12-15 | Agent added `onDelete: Cascade` on `Attachment.uploadedBy` (not in spec) | Rejected → reverted, migration regenerated | Don't change the data model silently | [[Data Model]] |
| 2026-12-15 | Spec + first code: cookie `Secure` whenever `NODE_ENV=production` | Changed → Secure in production **over HTTPS** (`x-forwarded-proto`) | Tests/CI against a production build over http got 401s; Render is always HTTPS so production is unchanged | [[ADR-004 Mock Auth with Signed Cookie]] |
| 2026-12-15 | Spec: `middleware.ts` | Changed → `proxy.ts` | Next.js 16 renamed the file convention; same feature | [[Repo Folder Structure]] |
| 2026-12-15 | First `proxy.ts` sent logged-in users from `/login` to `/` | Changed → login page checks the user exists in the DB | A valid-signature cookie for a deleted user looped `/login` ↔ `/` | [[Feature - Mock Auth]] |
| 2026-12-15 | zod email check ran before `.trim().toLowerCase()` | Changed → normalize, then `.pipe(z.email())` | Padded/uppercase emails were rejected; caught by a test | [[Validation and Error Handling]] |
| 2026-12-15 | Agent-written test used `{"type":"doc","content":[]}` as valid content | Test fixed; server kept; new test asserts it is rejected | The editor schema needs at least one block; the server was right | [[Testing Strategy]] |
| 2026-12-15 | mammoth default conversion | Changed → `styleMap: ["u => u"]` | mammoth drops underline otherwise | [[Feature - File Upload and Import]] |
| 2026-12-15 | Spec `render.yaml`: `npm ci && npm run build` | Changed → `npm ci --include=dev` | With `NODE_ENV=production`, npm skips devDependencies `next build` needs | [[Deployment - Render]] |
| 2026-12-15 | Spec: "StarterKit + Underline extension" | Changed → StarterKit only | TipTap v3 StarterKit already includes Underline | [[ADR-003 TipTap JSON as Document Format]] |
| 2026-12-15 | System font stack | Changed → self-hosted Inter (`next/font`) | Screenshots showed no bold weight on a machine without bold system fonts | [[Feature - Rich Text Editing]] |
| 2026-12-15 | `prisma migrate reset` refused by Prisma's AI-agent guard | Not bypassed → recreated the agent's own empty DB container | Respect the guard; nothing of the user's touched | — |
| 2026-12-15 | Dashboard delete showed a toast before the list refreshed | Changed → remove the card immediately | Found by a browser test; snappier UI | [[User Flows]] |
| 2026-12-15 | Building the stretch on `main` right after local checks | Rejected → kept on branch `stretch/export-markdown` | DoD requires the live URL first | [[Definition of Done]] |
| 2026-12-15 | First `?next=` check on `/login` (`startsWith("/") && !startsWith("//")`) | Changed → resolve against a dummy origin, require same origin | `/\evil.com` passed the check and browsers treat it as `//evil.com` (open redirect). Regression test added | [[Feature - Mock Auth]] |
| 2026-12-15 | Path-traversal file name test expected the app to answer | Changed → also accept the edge firewall's 403 | In production, Cloudflare in front of Render blocks `../../etc/…` first; both outcomes are safe | [[Testing Strategy]] |
| 2026-12-15 | Bare `@tiptap/html` import | Changed → `@tiptap/html/server` | Under CommonJS it resolved to the browser build and threw in Node (found while building export) | [[Stretch - Export to Markdown]] |
| 2026-12-15 | turndown default list output (loose lists) | Changed → custom tight-list rule | Clean, hand-written-looking Markdown | [[Stretch - Export to Markdown]] |
| 2026-12-15 | Toolbar with no pointer cursor and an almost-white hover color (passed every automated check) | Changed after the human's manual test → pointer cursor, visible hover and active states | Tests proved clicks worked, but the UI looked dead to a real user | [[Feature - Rich Text Editing]] |
| 2026-12-15 | Spec error codes | Added `PAYLOAD_TOO_LARGE` (413) for JSON bodies over ~1.1 MB | A huge JSON body shouldn't be parsed at all; `FILE_TOO_LARGE` is for files | [[Validation and Error Handling]] |

The planning-time *Example* rows were removed: those mistakes didn't happen during the build. Only real events are logged above.
