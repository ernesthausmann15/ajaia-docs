---
tags: [deliverables, video]
---
# Walkthrough Video Script (Loom)

Back to [[00 Home]] · Flows: [[User Flows]] · Target length: **5–7 minutes**

| Time | Show | Say |
|---|---|---|
| 0:00–0:30 | Live URL, login page | What it is, the stack, and that everything shown is on the deployed build |
| 0:30–2:00 | Alice: new doc, rename, H1, bold, underline, lists → refresh | Editing + persistence. "Stored as editor JSON, so formatting comes back exactly." → [[ADR-003 TipTap JSON as Document Format]] |
| 2:00–3:00 | Upload `sample.md` → new doc; import `.docx` into a doc; attach a PDF; try a `.exe` | Three upload actions + validation → [[Feature - File Upload and Import]] |
| 3:00–4:15 | Share with Bob → log in as Bob → edit → Carol gets 404 → Alice removes Bob | Sharing model and why 404 vs 403 → [[Access Control Logic]] |
| 4:15–5:00 | Code: `lib/access.ts`, one route, `schema.prisma` | Thin routes, one place for permissions → [[Architecture Overview]] |
| 5:00–5:45 | Terminal: `pytest -v` passing (and against production) | What the tests prove → [[Testing Strategy]] |
| 5:45–6:30 | Obsidian graph view + canvas | Spec-first AI workflow: the vault was the agent's instructions; what I changed or rejected → [[AI Tools Log]] |
| 6:30–7:00 | Status note | What's left and the next 2–4 hours → [[Status - Working vs Incomplete]] |

## Tips
- Log in as Bob in a second browser profile beforehand, so switching is instant.
- Wake the Render service a few minutes before recording.
- Save the Loom as **unlisted** and test the link while logged out.
