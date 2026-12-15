---
tags: [architecture, stack]
---
# Tech Stack

Back to [[00 Home]] · Overview: [[Architecture Overview]]

| Area | Choice | Why | Decision |
|---|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Front end and API in one app, typed end to end | [[ADR-001 Next.js Full Stack]] |
| Editor | **TipTap 3** (StarterKit, which includes Underline in v3) | Covers every required format; outputs clean JSON | [[ADR-003 TipTap JSON as Document Format]] |
| Database | **PostgreSQL** | Relational sharing model, `jsonb` for content | [[ADR-002 Postgres with Prisma]] |
| ORM | **Prisma 6.19** (pinned; see [[Changed or Rejected AI Output]]) | Readable schema, migrations, typed queries | [[ADR-002 Postgres with Prisma]] |
| Validation | **zod** | One schema for parsing and for TS types | [[Validation and Error Handling]] |
| Auth | Signed httpOnly cookie + bcryptjs | Simple, readable mock auth | [[ADR-004 Mock Auth with Signed Cookie]] |
| Import | `mammoth` (.docx), `marked` (.md), `sanitize-html`, `@tiptap/html` | Small, well-known libraries | [[Feature - File Upload and Import]] |
| Export (stretch) | `turndown` | HTML → Markdown | [[Stretch - Export to Markdown]] |
| Styling | Tailwind CSS | Fast, consistent UI | — |
| Tests | **Pytest** + `requests` | Black-box API tests | [[ADR-005 Pytest Black-Box API Tests]] |
| Source | GitHub | Render deploys from it | [[ADR-006 Render Deployment from GitHub]] |
| Hosting | Render Web Service + Render Postgres | Easy Node + Postgres hosting | [[Deployment - Render]] |
| Video | Loom (unlisted) | Required walkthrough | [[Walkthrough Video Script]] |

## Versions
Pin exact versions in `package.json` and `requirements.txt` when the project is created. Use the current LTS release of Node.js and write it in `.nvmrc` and in `"engines"` so Render uses the same version.
