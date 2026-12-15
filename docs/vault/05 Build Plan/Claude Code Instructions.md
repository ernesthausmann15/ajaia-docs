---
tags: [plan, agent]
---
# Claude Code Instructions

Back to [[00 Home]] · Entry point: [[CLAUDE]] · Plan: [[Build Phases]]

## How to give this vault to Claude Code
1. Copy this vault into the repo as `docs/vault/` (or keep it next to the repo).
2. Copy `CLAUDE.md` to the **repo root** and change the first line to: "Project docs are in `docs/vault/`. Start with `docs/vault/00 Home.md`."
3. Start each session with a prompt like: *"Read CLAUDE.md and the notes it links. We are on Phase N of Build Phases. Plan first, then build."*
4. Wiki links like `[[Data Model]]` point to `Data Model.md` somewhere in the vault. Search by file name.

## Working rules for the agent
1. **Plan before code.** At the start of each phase, list the files to create or change and wait for a "go".
2. **One phase at a time.** Don't start the next phase until the [[Definition of Done]] items for this one pass.
3. **Follow the ADRs.** Need a different library or pattern? Stop and ask. Don't swap it silently.
4. **Thin routes.** Route = `withErrors` + zod parse + `requireUser` + `getDocumentForUser` + service call. Nothing more.
5. **No ownership checks outside `lib/access.ts`.**
6. **Small commits** with clear messages: `feat(sharing): owner can revoke access`.
7. **Run checks before saying "done":** `npm run lint`, `npm run typecheck`, `pytest -v`. Paste the result.
8. **No secrets in code or commits.** Use `.env` only.
9. **No scope creep.** Anything not in [[Scope and Non-Goals]] goes in [[Status - Working vs Incomplete]] as an idea, not into the code.
10. **Keep the log.** After each phase, add to [[AI Tools Log]]. If the human changes or rejects your output, write it in [[Changed or Rejected AI Output]].

## Prompts that work well
- "Write `lib/access.ts` exactly to the rule table in Access Control Logic. Then list every route and which `need` level it uses."
- "Write the failing Pytest for X first, then make it pass."
- "Review this diff against Validation and Error Handling. List any route that skips zod or `withErrors`."
- "What could break in production on Render with this change?"
