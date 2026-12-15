---
tags: [architecture, data]
---
# Data Model

Back to [[00 Home]] · Used by [[API Contract]], [[Access Control Logic]], [[Feature - Persistence]]

```mermaid
erDiagram
  User ||--o{ Document : owns
  User ||--o{ DocumentShare : "is given"
  Document ||--o{ DocumentShare : "has"
  Document ||--o{ Attachment : "has"
  User ||--o{ Attachment : uploads
```

## Prisma schema (starting point)
```prisma
generator client { provider = "prisma-client-js" }
datasource db { provider = "postgresql"; url = env("DATABASE_URL") }

model User {
  id           String          @id @default(uuid())
  email        String          @unique
  name         String
  passwordHash String
  createdAt    DateTime        @default(now())
  documents    Document[]      @relation("OwnedDocuments")
  shares       DocumentShare[]
  attachments  Attachment[]
}

model Document {
  id          String          @id @default(uuid())
  title       String          @default("Untitled document") @db.VarChar(200)
  content     Json            // TipTap JSON, see ADR-003
  ownerId     String
  owner       User            @relation("OwnedDocuments", fields: [ownerId], references: [id], onDelete: Cascade)
  shares      DocumentShare[]
  attachments Attachment[]
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  @@index([ownerId])
}

enum ShareRole { EDITOR VIEWER }   // only EDITOR is used for now

model DocumentShare {
  id         String    @id @default(uuid())
  documentId String
  userId     String
  role       ShareRole @default(EDITOR)
  createdAt  DateTime  @default(now())
  document   Document  @relation(fields: [documentId], references: [id], onDelete: Cascade)
  user       User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([documentId, userId])
  @@index([userId])
}

model Attachment {
  id           String   @id @default(uuid())
  documentId   String
  uploadedById String
  filename     String
  mimeType     String
  sizeBytes    Int
  data         Bytes    // see ADR-007
  createdAt    DateTime @default(now())
  document     Document @relation(fields: [documentId], references: [id], onDelete: Cascade)
  uploadedBy   User     @relation(fields: [uploadedById], references: [id])

  @@index([documentId])
}
```

## Notes
- Empty document content = `{ "type": "doc", "content": [{ "type": "paragraph" }] }`
- `@@unique([documentId, userId])` blocks duplicate shares at the database level → `409 ALREADY_SHARED`.
- The owner is **never** stored in `DocumentShare`. Ownership comes only from `Document.ownerId`.
- Never `select` the `data` column when listing attachments (it can be large).
- `ShareRole.VIEWER` is ready for later. See [[Scope and Non-Goals]].
