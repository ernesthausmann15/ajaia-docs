---
tags: [adr, decision]
status: accepted
---
# ADR-004: Mock auth with a signed cookie

Back to [[00 Home]] · Related: [[Feature - Mock Auth]], [[Seed Users]]

**Context.** The brief allows seeded accounts, mock auth and a simple login. Reviewers must be able to switch between users quickly to test sharing.

**Decision.** Seeded users with bcrypt-hashed demo passwords. On login, set an httpOnly cookie holding `userId.HMAC(userId, SESSION_SECRET)`. `requireUser()` checks the signature on every API call.

**Why**
- About 40 lines of readable code. Reviewers can see the whole auth system in one file (`lib/session.ts`).
- It still behaves like real auth: httpOnly, signed, SameSite=Lax, Secure in production. So the access rules are tested in real conditions.
- Demo-account buttons on the login page make the sharing review fast.

**Trade-offs we accept**
- No expiry, no rotation, no sign-up. Clearly a mock, and stated in the README.
- The session can't be revoked on the server. Acceptable for a demo.

**Rejected:** NextAuth/Auth.js (more setup than this needs), a "pick a user" dropdown with no password (too far from a real login flow).
