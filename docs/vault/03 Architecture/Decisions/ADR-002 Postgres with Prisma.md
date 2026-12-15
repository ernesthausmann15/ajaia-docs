---
tags: [adr, decision]
status: accepted
---
# ADR-002: PostgreSQL with Prisma

Back to [[00 Home]] · Related: [[Data Model]], [[Feature - Persistence]]

**Context.** We need lasting storage for users, documents, shares and attachments, and the sharing model is relational.

**Decision.** PostgreSQL (Render Postgres in production, Docker locally), accessed through Prisma.

**Why**
- Sharing is a many-to-many relationship. Foreign keys and a unique `(documentId, userId)` constraint enforce the rules in the database itself.
- `jsonb` stores TipTap JSON without a second storage system. See [[ADR-003 TipTap JSON as Document Format]].
- Prisma gives a readable schema, versioned migrations (`prisma migrate`) and a typed client. Reviewers can read `schema.prisma` and understand the data in a minute.

**Trade-offs we accept**
- Prisma adds a build step (`prisma generate`) and a migration step at deploy time. See [[Deployment - Render]].
- Some advanced SQL is less natural in Prisma. We don't need it here.

**Rejected:** SQLite (data would not last on Render's temporary disk), MongoDB (we would have to build the relations by hand), Drizzle (fine too; Prisma chosen because it is more familiar and easier to read).
