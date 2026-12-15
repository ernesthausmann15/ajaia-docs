---
tags: [ai-workflow, log]
---
# Changed or Rejected AI Output

Back to [[00 Home]] · Feeds [[AI Workflow Note Template]]

Reviewers care most about this note: it shows judgment. Write down every time you overrode the AI.

| Date | What the AI produced | Changed / Rejected | Why | Link |
|---|---|---|---|---|
| 2026-12-15 | Brief listed a ".x" upload type | Changed → `.docx` | Most likely meaning for a document editor; flagged in the brief note | [[Assignment Brief]] |
| | *Example:* ownership check written inline in a route | Rejected → moved to `lib/access.ts` | One source of truth for permissions | [[Access Control Logic]] |
| | *Example:* returned 403 to users with no access | Changed → 404 | Don't reveal that a document exists | [[Access Control Logic]] |
| | *Example:* stored editor HTML | Rejected → TipTap JSON | Safer, exact reload | [[ADR-003 TipTap JSON as Document Format]] |
| | | | | |

Delete the *Example* rows if they didn't actually happen. Only log what really happened.
