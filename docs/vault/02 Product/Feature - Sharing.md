---
tags: [feature, required, access]
status: planned
---
# Feature: Sharing

Back to [[00 Home]] · Logic: [[Access Control Logic]] · Data: [[Data Model]] · Users: [[Seed Users]]

## The model (simple on purpose)
- Every document has exactly **one owner**: the user who created it.
- The owner can **share** it with other users by email.
- A shared user can **open and edit the content**, and add attachments.
- Only the owner can **rename, delete, share, or remove access**.
- Anyone else gets a **404**, as if the document does not exist.

> [!note] Why "shared = can edit"
> The brief asks for one working access level. A `role` column (`EDITOR` by default) exists so `VIEWER` can be added later without changing the database. That would be the "rule-based permissions" stretch item, which we did **not** pick.

## UI
- **Dashboard** has two sections:
  - **My documents**: each card shows a "Shared with N" badge when shared
  - **Shared with me**: each card shows "Owner: Alice" and a "Shared" badge
- **Share button** in the editor header (owner only) opens a dialog:
  - email input + **Share** button (pick from the seeded user list)
  - list of people with access, each with a **Remove** button
- A shared user sees a banner: "Shared with you by Alice. You can edit."

## Rules and errors
| Case | Result |
|---|---|
| Share with an email that doesn't exist | `404 USER_NOT_FOUND` |
| Share with yourself | `400 CANNOT_SHARE_WITH_SELF` |
| Share with someone who already has access | `409 ALREADY_SHARED` |
| A shared user tries to share, rename or delete | `403 FORBIDDEN` (they can already see the doc, so nothing is revealed) |
| A user with no access tries anything on the doc | `404 NOT_FOUND` (the doc's existence is hidden). See [[Access Control Logic]]. |

## Demo script (for [[Walkthrough Video Script]])
1. Log in as **Alice** → create "Q1 Plan" → share with `bob@ajaia.test`
2. Log out → log in as **Bob** → "Q1 Plan" appears under **Shared with me** → edit it
3. Log in as **Carol** → she cannot see it; opening the URL directly gives "Document not found"
4. Back as Alice → remove Bob → Bob loses access

## Acceptance checks
- [ ] All four demo steps work on the live Render URL
- [ ] Covered by the sharing tests in [[Testing Strategy]]
