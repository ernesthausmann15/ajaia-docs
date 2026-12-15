---
tags: [deliverables, template, ai]
---
# AI Workflow Note Template

Back to [[00 Home]] · Export to `docs/AI_WORKFLOW.md`. Pull the facts from [[AI Tools Log]], [[Changed or Rejected AI Output]] and [[Verification Log]].

---

# AI Workflow

## Tools used
| Tool | Used for |
|---|---|
| Claude (chat) | Turning the brief into a scoped spec and this documentation vault |
| Obsidian | Spec-as-docs: linked notes and ADRs the agent reads as its instructions |
| Claude Code | Building phase by phase from the vault |
| <others> | |

## My process
1. Wrote the spec first: scope, data model, API contract, access rules and ADRs in Obsidian.
2. Gave the vault to Claude Code as its instructions (`CLAUDE.md` → linked notes).
3. Built in phases; planned before coding; deployed in phase 0.
4. Checked every phase with lint, type checks, Pytest and a manual check on the live URL.

## Where AI sped things up
- <e.g. scaffolding routes and zod schemas from the API Contract note>
- <e.g. writing the Pytest suite from the rule table>
- <e.g. TipTap toolbar boilerplate>

## What I changed or rejected
| AI suggested | What I did | Why |
|---|---|---|
| <from Changed or Rejected AI Output> | | |

## How I verified
- **Correctness:** Pytest API suite (auth, CRUD, sharing, uploads); sharing test also run against production
- **UX quality:** manual run of every flow in User Flows, keyboard-only check, error states
- **Implementation:** read every diff; access checks only in `lib/access.ts`; lint + typecheck
- **Reliability:** idempotent seed, health check, conflict detection (409), size and type limits
