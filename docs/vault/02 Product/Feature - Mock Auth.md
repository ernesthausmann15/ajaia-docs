---
tags: [feature, required, auth]
status: planned
---
# Feature: Mock Auth

Back to [[00 Home]] · Decision: [[ADR-004 Mock Auth with Signed Cookie]] · Users: [[Seed Users]]

## What the user sees
- `/login` page with email and password fields.
- Under the form, a **"Demo accounts"** box with one-click buttons for Alice, Bob and Carol (fills the form in). This makes the sharing review quick for reviewers.
- Header shows the current user's name and a **Log out** button.

## How it works
1. `POST /api/auth/login { email, password }` → check against the seeded user (bcrypt hash).
2. On success, set an **httpOnly, SameSite=Lax, Secure (in prod)** cookie `session` = `userId.signature` (HMAC-SHA256 with `SESSION_SECRET`).
3. `middleware.ts` sends any logged-out request for app pages to `/login`.
4. API routes call `requireUser(req)` → returns the user or throws `401 UNAUTHENTICATED`.
5. `POST /api/auth/logout` clears the cookie. `GET /api/auth/me` returns the current user.

## Not included (on purpose)
Sign-up, password reset, OAuth, session expiry rules. See [[Scope and Non-Goals]].

## Acceptance checks
- [ ] Wrong password → "Invalid email or password" (same message for unknown email)
- [ ] A changed cookie value → treated as logged out
- [ ] API without a cookie → 401 (tested in [[Testing Strategy]])
