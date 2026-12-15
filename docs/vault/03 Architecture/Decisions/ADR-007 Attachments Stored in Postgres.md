---
tags: [adr, decision, storage]
status: accepted
---
# ADR-007: Store attachments in Postgres (bytea)

Back to [[00 Home]] · Related: [[Feature - File Upload and Import]], [[Data Model]]

**Context.** Attachments must last. Render web service disks are temporary unless a paid persistent disk is added, and S3 adds credentials and setup.

**Decision.** Store the file bytes in `Attachment.data` (`bytea`), with a **5 MB limit** per file.

**Why**
- No extra service or secrets. Backups and deletes follow the document (cascade).
- Works the same locally and on Render.

**Trade-offs we accept**
- Not suitable for big files or high traffic (database bloat, memory use). Fine for a demo with a size limit.
- List queries must leave out the `data` column.

**Next step (write it in [[Status - Working vs Incomplete]]):** move to S3 or Cloudflare R2 with pre-signed URLs and keep only metadata in Postgres.
