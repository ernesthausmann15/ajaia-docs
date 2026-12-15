---
tags: [adr, decision]
status: accepted
---
# ADR-001: Next.js as the full-stack framework

Back to [[00 Home]] · Related: [[Architecture Overview]], [[Tech Stack]]

**Context.** The assessment needs a front end, an API and a deployment that reviewers can reach, all under time pressure.

**Decision.** One Next.js (App Router) + TypeScript app. Pages and `/api/*` route handlers live in the same project.

**Why**
- One repo, one build, one Render service, one URL. No CORS and no second deployment.
- TypeScript types are shared between the UI and the API (zod schemas → types).
- It matches the role's expected stack.

**Trade-offs we accept**
- The API is tied to Next.js. Fine for this size; the services in `lib/services/` hold the logic, so they could move to a separate server later.
- Large uploads are not a good fit for serverless-style handlers. That's acceptable with a 5 MB limit. See [[Feature - File Upload and Import]].

**Rejected:** separate Express/FastAPI backend. More to deploy and wire up, with no gain for this scope.
