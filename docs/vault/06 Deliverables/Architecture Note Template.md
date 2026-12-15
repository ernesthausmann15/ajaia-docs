---
tags: [deliverables, template]
---
# Architecture Note Template

Back to [[00 Home]] · Export to `docs/ARCHITECTURE.md`. Keep it **short** (1–2 pages). Sources: [[Architecture Overview]], all ADRs, [[Scope and Non-Goals]]

---

# Architecture

## Summary
One Next.js app (UI + API) on Render, backed by Render Postgres. Documents are stored as TipTap JSON; sharing is a join table; every permission check goes through one helper.

## Diagram
<paste the mermaid diagram from Architecture Overview, or a screenshot of it>

## What I prioritized and why
1. **A complete, deployed core slice over breadth.** Every required feature works end to end on the live URL.
2. **Correct access control.** One helper (`lib/access.ts`), 404 for strangers, and the main automated test covers it.
3. **Exact formatting persistence.** Editor JSON is stored as-is (ADR-003).
4. **Reviewer experience.** Demo-account buttons, seeded shared docs, clear errors.

## Key decisions (one line each)
| Decision | Why | Trade-off |
|---|---|---|
| Next.js full stack | one deployable | API tied to Next |
| Postgres + Prisma | relational sharing, jsonb | migration step on deploy |
| TipTap JSON | exact reload, safe | tied to TipTap |
| Signed-cookie mock auth | simple, readable | not production auth |
| Pytest over HTTP | tests real behaviour | needs running app |
| Attachments in Postgres | no extra service | not for big files |

## Deliberately not built
Real-time co-editing, real auth, viewer/commenter roles, object storage. (Why: see Scope and Non-Goals.)

## What I would do next
<copy from Status - Working vs Incomplete>
