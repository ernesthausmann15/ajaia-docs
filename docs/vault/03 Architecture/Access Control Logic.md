---
tags: [architecture, access, security]
---
# Access Control Logic

Back to [[00 Home]] · Feature: [[Feature - Sharing]] · Data: [[Data Model]] · Tests: [[Testing Strategy]]

## The rule table (the single source of truth)
| Action | Owner | Shared user | Anyone else |
|---|---|---|---|
| See in dashboard | ✅ My documents | ✅ Shared with me | ❌ |
| Open / read | ✅ | ✅ | 404 |
| Edit content | ✅ | ✅ | 404 |
| Import into doc | ✅ | ✅ | 404 |
| Add attachment | ✅ | ✅ | 404 |
| Delete attachment | ✅ any | ✅ own uploads only | 404 |
| Rename | ✅ | 403 | 404 |
| Share / remove access | ✅ | 403 | 404 |
| Delete document | ✅ | 403 | 404 |

**Why 404 for strangers:** a 403 would tell them the document exists. **Why 403 for shared users:** they can already see the doc, so a clear "not allowed" is more helpful.

## One helper, used by every route (`lib/access.ts`)
```ts
export type Access = "owner" | "editor";
export type Need = "view" | "edit" | "manage";

export async function getDocumentForUser(userId: string, docId: string, need: Need) {
  const doc = await prisma.document.findUnique({
    where: { id: docId },
    include: { shares: { where: { userId }, select: { role: true } } },
  });
  if (!doc) throw new AppError(404, "NOT_FOUND", "Document not found");

  const access: Access | null =
    doc.ownerId === userId ? "owner" : doc.shares.length ? "editor" : null;

  if (!access) throw new AppError(404, "NOT_FOUND", "Document not found");
  if (need === "manage" && access !== "owner")
    throw new AppError(403, "FORBIDDEN", "Only the owner can do this");

  return { doc, access };
}
```
- `view` and `edit` are the same check today. They are kept separate so a `VIEWER` role can be added later by changing this one function.
- Routes never compare `ownerId` themselves. Code review rule in [[Claude Code Instructions]].

## Dashboard queries
```ts
owned  = prisma.document.findMany({ where: { ownerId: userId } })
shared = prisma.document.findMany({ where: { shares: { some: { userId } } } })
```

## Tested by
`tests/test_sharing.py`. See [[Testing Strategy]].
