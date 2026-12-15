---
tags: [adr, decision, deploy]
status: accepted
---
# ADR-006: Deploy on Render from GitHub

Back to [[00 Home]] · Related: [[Deployment - Render]], [[Local Setup and Run]]

**Context.** Reviewers need a live URL. Source control is Git on GitHub.

**Decision.** A Render Web Service (Node) connected to the GitHub repo, plus a Render Postgres database, both described in `render.yaml`. Every push to `main` deploys automatically.

**Why**
- Hosted Postgres and Node on one platform, with `DATABASE_URL` wired in for us.
- Push-to-deploy means the live build always matches the repo.
- `render.yaml` keeps the infrastructure in the repo, where reviewers can read it.

**Trade-offs we accept**
- Free or low-tier instances may sleep when idle, so the first request can be slow. Write this in the README and in `SUBMISSION.md` so reviewers aren't surprised. Check Render's current plan terms before submitting.
- Migrations and the seed script run on every deploy, so the seed must be **safe to run many times** (upserts).

**Rejected:** Vercel + a separate database (two providers to set up), Docker on a VPS (more operations work than this needs).
