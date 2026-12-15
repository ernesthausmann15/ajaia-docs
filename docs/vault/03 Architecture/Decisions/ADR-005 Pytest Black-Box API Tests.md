---
tags: [adr, decision, testing]
status: accepted
---
# ADR-005: Pytest for black-box API tests

Back to [[00 Home]] · Related: [[Testing Strategy]], [[API Contract]]

**Context.** The brief asks for at least one meaningful automated test. We chose Pytest, while the app is TypeScript.

**Decision.** Pytest + `requests` tests that call the running app over HTTP (`BASE_URL`, default `http://localhost:3000`). They do not import any app code.

**Why**
- They test what reviewers will actually use: real routes, real cookies, real Postgres, real access rules.
- They don't depend on how the app is built inside. The same suite can run against the live Render URL as a smoke test.
- Pytest fixtures make "log in as Alice / Bob / Carol" short and readable.

**Trade-offs we accept (be ready to explain this in the video)**
- A reviewer may expect a JavaScript test runner in a TS project. Answer: these are contract and integration tests, so the language of the test is separate from the app on purpose.
- The app and database must be running first. `README.md` documents this, and CI can start them.
- No unit tests for React components. The highest-risk logic (access control, validation, import) is covered through the API.

**Optional extra if time allows:** one small Vitest unit test for `lib/import.ts`. Not required.
