---
tags: [architecture, repo]
---
# Repo Folder Structure

Back to [[00 Home]] · Overview: [[Architecture Overview]]

```
ajaia-docs/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (app)/page.tsx                  # dashboard: owned + shared
│   ├── (app)/docs/[id]/page.tsx        # editor page
│   ├── api/
│   │   ├── auth/{login,logout,me}/route.ts
│   │   ├── users/route.ts
│   │   ├── health/route.ts
│   │   ├── documents/route.ts                     # GET list, POST create
│   │   ├── documents/import/route.ts              # POST new doc from file
│   │   ├── documents/[id]/route.ts                # GET, PATCH, DELETE
│   │   ├── documents/[id]/import/route.ts
│   │   ├── documents/[id]/attachments/route.ts
│   │   ├── documents/[id]/shares/route.ts
│   │   ├── documents/[id]/shares/[userId]/route.ts
│   │   ├── documents/[id]/export/route.ts         # stretch
│   │   └── attachments/[id]/route.ts
│   └── layout.tsx
├── components/
│   ├── editor/{Editor,Toolbar,SaveStatus,ImportButton}.tsx
│   ├── docs/{DocCard,DocList,AttachmentsPanel}.tsx
│   └── share/ShareDialog.tsx
├── lib/
│   ├── prisma.ts          # single Prisma client
│   ├── session.ts         # sign/verify cookie, requireUser()
│   ├── access.ts          # getDocumentForUser()  ← see Access Control Logic
│   ├── errors.ts          # AppError + toResponse()
│   ├── validation.ts      # zod schemas
│   ├── uploads.ts         # read multipart file, check size + extension + content
│   ├── import.ts          # txt/md/docx → sanitized HTML
│   ├── editor-schema.ts   # shared TipTap extensions (client + server)
│   └── services/{documents,shares,attachments}.ts
├── proxy.ts               # redirect logged-out users to /login (Next.js 16 name for middleware.ts)
├── prisma/{schema.prisma,migrations/,seed.ts}
├── tests/                 # Pytest
│   ├── conftest.py
│   ├── fixtures/{sample.txt,sample.md,sample.docx,sample.pdf,bad.exe,broken.docx}
│   ├── test_auth.py
│   ├── test_documents.py
│   ├── test_sharing.py
│   └── test_uploads.py
├── docs/                  # copied from this vault before submitting
│   ├── ARCHITECTURE.md
│   └── AI_WORKFLOW.md
├── .github/workflows/ci.yml   # optional: lint, typecheck, build, pytest
├── render.yaml
├── .env.example
├── requirements.txt       # pytest, requests
├── README.md
├── SUBMISSION.md
└── WALKTHROUGH.txt
```

Links: [[Access Control Logic]] · [[Validation and Error Handling]] · [[Testing Strategy]] · [[Deployment - Render]] · [[Submission Checklist]]
