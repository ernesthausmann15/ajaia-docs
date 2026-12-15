---
tags: [deliverables, status]
---
# Status: Working vs Incomplete

Back to [[00 Home]] · Update this as you build. It goes into [[SUBMISSION Template]] and [[Architecture Note Template]].

## ✅ Working end to end
- [ ] <fill in as features pass Definition of Done>

## ⚠️ Partial
- [ ] <feature>: what works / what doesn't

## ❌ Not built (on purpose) → [[Scope and Non-Goals]]
- Real-time co-editing
- Real auth
- Viewer/commenter roles
- Object storage for attachments

## Next 2–4 hours
1. **Viewer role**: the `ShareRole.VIEWER` column already exists; add a read-only editor mode and one `need === "edit"` check in [[Access Control Logic]] (about 1h)
2. **Attachments to S3/R2** with pre-signed URLs → [[ADR-007 Attachments Stored in Postgres]] (about 1h)
3. **Presence indicator** ("Bob is viewing"), polling every 10s (about 1h)
4. <[[Stretch - Export to Markdown]] if not done> (about 45m)
5. Playwright end-to-end test of the sharing flow in the UI (about 1h)
