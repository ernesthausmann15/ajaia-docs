---
tags: [brief]
---
# Assignment Brief

Back to [[00 Home]] · See also [[Evaluation Criteria]], [[Scope and Non-Goals]]

## The ask
Build a **small collaborative document editor** inspired by Google Docs. It does not need to match Google Docs exactly, but it must be usable, smooth and make sense as a product.

## Required capabilities

### 1. Document creation and editing → [[Feature - Document CRUD]], [[Feature - Rich Text Editing]]
- Create a document
- Rename a document
- Edit document content in the browser
- Save and reopen documents
- Basic rich text: **bold**, *italic*, underline, headings (or text sizes), bulleted and numbered lists

### 2. File upload → [[Feature - File Upload and Import]]
- Upload a `.txt`, `.md` or `.docx` file
- Attach a file to a document
- Import content from a file into an existing draft

> [!question] Check this
> The brief says ".x file". We read it as **.docx**. If it means something else, update [[Feature - File Upload and Import]].

### 3. Sharing → [[Feature - Sharing]], [[Access Control Logic]]
A simple model that shows clear intent and logic that works. It does not need enterprise access control. At minimum:
- A document owner
- A way for the owner to give another user access
- A visible difference between **owned** and **shared** documents

Simulated with seeded accounts, mock authentication and a lightweight login. See [[Feature - Mock Auth]], [[Seed Users]].

### 4. Persistence → [[Feature - Persistence]]
- Documents are still there after a page refresh
- Formatting and structure are kept in a sensible way
- Shared access can be demonstrated
- Storage: **PostgreSQL** (our choice). See [[ADR-002 Postgres with Prisma]].

### 5. Engineering quality → [[Validation and Error Handling]], [[Testing Strategy]]
- Clear setup and run instructions → [[Local Setup and Run]]
- A working deployment reviewers can open → [[Deployment - Render]]
- Basic validation and error handling
- At least one meaningful automated test → [[ADR-005 Pytest Black-Box API Tests]]

### 6. Written notes
- A short architecture note: what we prioritized and why → [[Architecture Note Template]]
- An AI workflow note → [[AI Workflow Note Template]]:
  - which AI tools were used
  - where AI sped up the work
  - what AI output was changed or rejected
  - how correctness, UX quality, implementation and reliability were checked

### 7. Walkthrough video (Loom) → [[Walkthrough Video Script]]
- The main user flow
- What works end to end
- What was prioritized on purpose
- Key implementation decisions
- How the AI-assisted workflow went

## Optional (only ONE, only if time is left)
Real-time presence, comments or suggestion mode, version history, **export to PDF or Markdown**, or rule-based permissions beyond basic access.
Our pick: [[Stretch - Export to Markdown]].

## What to submit → [[Submission Checklist]]
