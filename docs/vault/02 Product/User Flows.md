---
tags: [product, ux]
---
# User Flows

Back to [[00 Home]] · Used in [[Walkthrough Video Script]]

## Pages
| Route | Purpose |
|---|---|
| `/login` | Log in, with demo account buttons → [[Feature - Mock Auth]] |
| `/` (dashboard) | My documents, Shared with me, New, Upload → [[Feature - Document CRUD]], [[Feature - Sharing]] |
| `/docs/[id]` | Editor, title, toolbar, share, import, attachments → [[Feature - Rich Text Editing]] |

## Flow A: Write a document (owner)
```mermaid
flowchart LR
  L[Login as Alice] --> D[Dashboard]
  D --> N[New document]
  N --> E[Editor]
  E --> T[Rename title]
  E --> F[Format: H1, bold, list]
  F --> S[Autosave: Saved]
  S --> R[Refresh: still there]
```

## Flow B: Upload and import
```mermaid
flowchart LR
  D[Dashboard] --> U[Upload sample.md] --> E1[New doc with headings]
  E2[Existing doc] --> I[Import sample.docx] --> M[Content added at cursor]
  E2 --> A[Attach PDF] --> DL[Download from list]
```

## Flow C: Sharing
```mermaid
flowchart LR
  A[Alice shares with Bob] --> B[Bob: Shared with me]
  B --> BE[Bob edits]
  C[Carol opens URL] --> NF[Document not found]
  A --> RM[Alice removes Bob] --> BL[Bob loses access]
```

## Empty, loading and error states
- Dashboard with no docs: "No documents yet. Create one or upload a file."
- Loading: skeleton cards, not a blank page
- 404 doc: "Document not found or you don't have access" + back button
- Save failed: status in red + automatic retry
