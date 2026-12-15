---
tags: [plan]
---
# Build Phases

Back to [[00 Home]] · Rules: [[Claude Code Instructions]] · Finish line: [[Definition of Done]]

Build in order. At the end of each phase: commit, push (Render redeploys), tick the checklist, and add a line to [[AI Tools Log]].

## Phase 0: Skeleton and deploy
- [x] `create-next-app` (TypeScript, App Router, Tailwind), Prisma, `.env.example`, `.nvmrc`
- [x] `schema.prisma` from [[Data Model]] → first migration
- [x] `lib/prisma.ts`, `lib/errors.ts`, `/api/health`
- [x] `render.yaml` written; build + start commands verified locally
- [ ] **deployed and green on Render** → [[Deployment - Render]] (needs the human's accounts)
- **Checkpoint:** live URL returns `{ ok: true, db: "up" }`

## Phase 1: Auth and seed
- [x] `prisma/seed.ts` → [[Seed Users]]
- [x] `lib/session.ts`, login/logout/me routes, `middleware.ts`, login page with demo buttons → [[Feature - Mock Auth]]
- [x] Pytest setup + `test_auth.py` → [[Testing Strategy]]
- **Checkpoint:** log in as Alice on the live URL

## Phase 2: Documents and editor (the core)
- [x] `lib/access.ts` → [[Access Control Logic]]
- [x] Document routes → [[API Contract]]
- [x] Dashboard (owned / shared sections), editor page, toolbar, autosave, save status → [[Feature - Document CRUD]], [[Feature - Rich Text Editing]]
- [x] Conflict check (409) → [[Feature - Persistence]]
- [x] `test_documents.py`
- **Checkpoint:** create → format → refresh → everything still there

## Phase 3: Sharing
- [x] Share routes, share dialog, badges, "shared with you" banner → [[Feature - Sharing]]
- [x] `test_sharing.py` (the key test)
- **Checkpoint:** Alice/Bob/Carol demo works on the live URL

## Phase 4: Upload, import, attachments
- [x] `lib/import.ts` + three routes + UI → [[Feature - File Upload and Import]]
- [x] Fixtures + `test_uploads.py`
- **Checkpoint:** md and docx import keep formatting; bad files show clear errors

## Phase 5: Polish and harden
- [x] Empty, loading and error states → [[User Flows]]
- [x] Look over every route for `withErrors` + zod + access helper → [[Validation and Error Handling]]
- [x] `npm run lint && npm run typecheck && pytest` all pass
- [x] Manual check of every flow on a local production build → [[Verification Log]]
- [ ] Same check on the live URL

## Phase 6: Write-ups and submission
- [x] README, ARCHITECTURE.md, AI_WORKFLOW.md, SUBMISSION.md, WALKTHROUGH.txt → [[Submission Checklist]]
- [ ] Record the Loom → [[Walkthrough Video Script]] (human)
- [x] Fill in [[Status - Working vs Incomplete]]

## Phase 7 (only if time is left): [[Stretch - Export to Markdown]]
Do it only after [[Definition of Done]] is fully met. Re-deploy, re-test and update the docs afterwards.

> [!warning] Time rule
> If a phase takes about 50% longer than planned, cut polish, not correctness. Write the cut in [[Status - Working vs Incomplete]].
