---
tags: [agent, instructions]
---
# CLAUDE.md: read this first

Project docs are in `docs/vault/`. Start with `docs/vault/00 Home.md`.

You are building the product described in this vault. This vault is the source of truth.

## Reading order
1. [[00 Home]]: the map of everything
2. [[Assignment Brief]] and [[Scope and Non-Goals]]: what to build and what NOT to build
3. [[Architecture Overview]], [[Data Model]], [[API Contract]], [[Access Control Logic]]
4. Every ADR note (`03 Architecture/Decisions/`): these decisions are settled. Do not swap a library or pattern without asking the human first.
5. [[Build Phases]]: build in this order and stop at each checkpoint
6. [[Claude Code Instructions]]: working rules
7. [[Definition of Done]]: how to know a phase is finished

## Hard rules
- Stack is fixed: Next.js (App Router) + TypeScript, PostgreSQL via Prisma, TipTap editor, zod validation, Pytest for API tests. See [[Tech Stack]].
- Do not add features outside [[Scope and Non-Goals]]. Only ONE stretch item is allowed: [[Stretch - Export to Markdown]], and only after [[Definition of Done]] is met.
- Every API route validates input with zod and returns the error shape in [[Validation and Error Handling]].
- Every document read or write goes through the access helpers in [[Access Control Logic]]. No route checks ownership on its own.
- Users without access get **404**, never 403, for a document (so the app does not reveal that a document exists).
- Never commit secrets. `.env` is git-ignored; `.env.example` is committed.
- After each phase, add an entry to [[AI Tools Log]], and record anything you changed or rejected in [[Changed or Rejected AI Output]].
