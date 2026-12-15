---
tags: [engineering, deploy]
---
# Deployment: Render

Back to [[00 Home]] · Decision: [[ADR-006 Render Deployment from GitHub]] · Local: [[Local Setup and Run]]

## Deploy early
Get "hello world + login + health check" live on Render in the **first phase** of [[Build Phases]]. Deployment problems found at the end are the most common way to miss a deadline.

## `render.yaml` (Blueprint)
```yaml
databases:
  - name: ajaia-db
    databaseName: ajaia
    user: ajaia

services:
  - type: web
    name: ajaia-docs
    runtime: node
    buildCommand: npm ci --include=dev && npm run build   # NODE_ENV=production would skip devDependencies
    startCommand: npx prisma migrate deploy && npm run db:seed && npm start
    healthCheckPath: /api/health
    envVars:
      - key: DATABASE_URL
        fromDatabase: { name: ajaia-db, property: connectionString }
      - key: SESSION_SECRET
        generateValue: true
      - key: DEMO_PASSWORD
        value: demo1234
      - key: NODE_ENV
        value: production
```
Check the current Render docs for the exact `plan` field names and free-tier limits before deploying.

## Steps
1. Push the repo to GitHub (public, or give the reviewers access).
2. Render dashboard → **New → Blueprint** → choose the repo → apply.
3. Wait for the build → open `https://<name>.onrender.com/api/health` → `{ ok: true, db: "up" }`.
4. Log in as Alice → run the sharing demo from [[Feature - Sharing]].
5. Run the smoke test: `BASE_URL=https://<name>.onrender.com pytest -v -k sharing`.
6. Put the URL in [[SUBMISSION Template]].

## Gotchas
- `tsx` and `prisma` must be in `dependencies` (not `devDependencies`) if the seed and migrations run at start time.
- The seed must use `upsert` so redeploys don't fail or duplicate data.
- If the instance sleeps when idle, the first load can be slow. Say so in `SUBMISSION.md`.
- Set `Secure` on the cookie only in production **and** over HTTPS (`x-forwarded-proto`), so a production build over plain http (CI, local `npm start`) still works.
