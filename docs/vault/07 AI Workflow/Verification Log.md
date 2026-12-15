---
tags: [ai-workflow, quality]
---
# Verification Log

Back to [[00 Home]] · Feeds [[AI Workflow Note Template]] · Tests: [[Testing Strategy]] · Finish line: [[Definition of Done]]

## Automated
| Date | Command | Where | Result |
|---|---|---|---|
| | `npm run lint && npm run typecheck` | local | |
| | `pytest -v` | local | |
| | `BASE_URL=<render> pytest -v -k sharing` | production | |

## Manual (on the live URL)
| Flow | Checked | Notes |
|---|---|---|
| Login / logout, all three users | [ ] | |
| Create → format → refresh | [ ] | |
| Rename, delete (owner), blocked for Bob | [ ] | |
| Upload .txt / .md / .docx | [ ] | |
| Import into existing doc | [ ] | |
| Attach + download | [ ] | |
| Bad file type and size errors | [ ] | |
| Share → Bob sees and edits → Carol 404 → revoke | [ ] | |
| Two windows editing → 409 message | [ ] | |
| Keyboard-only editing | [ ] | |

## Code review checks
- [ ] Every route uses `withErrors` + zod → [[Validation and Error Handling]]
- [ ] No `ownerId` comparisons outside `lib/access.ts` (`grep -rn "ownerId" app/api`)
- [ ] Attachment list queries don't select `data`
- [ ] No secrets committed (`git log -p | grep -i secret`)
