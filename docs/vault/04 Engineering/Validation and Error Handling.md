---
tags: [engineering, errors]
---
# Validation and Error Handling

Back to [[00 Home]] · API: [[API Contract]] · Access: [[Access Control Logic]]

## One error shape everywhere
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Title must be 1–200 characters", "details": { "field": "title" } } }
```

## `lib/errors.ts`
```ts
export class AppError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) { super(message); }
}

export function withErrors(handler: Handler): Handler {
  return async (req, ctx) => {
    try { return await handler(req, ctx); }
    catch (e) {
      if (e instanceof AppError) return json({ error: { code: e.code, message: e.message, details: e.details } }, e.status);
      if (e instanceof ZodError) return json({ error: { code: "VALIDATION_ERROR", message: "Invalid input", details: e.flatten() } }, 400);
      console.error(e);                     // log full error on the server
      return json({ error: { code: "INTERNAL", message: "Something went wrong" } }, 500);  // never leak a stack trace
    }
  };
}
```
Every route is wrapped: `export const PATCH = withErrors(async (req, { params }) => { ... })`.

## zod schemas (`lib/validation.ts`)
```ts
export const loginSchema    = z.object({ email: z.string().email(), password: z.string().min(1) });
export const createDocSchema = z.object({ title: z.string().trim().min(1).max(200).optional() });
export const patchDocSchema  = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: tiptapDocSchema.optional(),          // { type: "doc", content: [...] }, max ~1 MB serialized
  baseUpdatedAt: z.string().datetime().optional(),
}).refine(v => v.title !== undefined || v.content !== undefined, "Nothing to update");
export const shareSchema    = z.object({ email: z.string().email() });
```

## Error codes
| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | zod failed |
| 400 | `EMPTY_FILE`, `CANNOT_SHARE_WITH_SELF` | |
| 401 | `UNAUTHENTICATED` | no or bad cookie; also wrong login (`INVALID_CREDENTIALS`) |
| 403 | `FORBIDDEN` | shared user tries an owner-only action |
| 404 | `NOT_FOUND`, `USER_NOT_FOUND` | no access, or no such doc or user |
| 409 | `CONFLICT`, `ALREADY_SHARED` | stale save; duplicate share |
| 413 | `FILE_TOO_LARGE` | over 5 MB |
| 413 | `PAYLOAD_TOO_LARGE` | JSON body over ~1.1 MB (added during the build) |
| 415 | `UNSUPPORTED_FILE_TYPE` | wrong extension or content |
| 422 | `IMPORT_FAILED` | file can't be converted |
| 500 | `INTERNAL` | anything unexpected |

## Client side
- A small `api()` fetch wrapper turns the error shape into a toast with `message`.
- `401` anywhere → go to `/login`.
- Forms check input before sending (same limits) but the **server is the real check**.
- React error boundary on the editor page: "Something went wrong. Reload."

Tested in [[Testing Strategy]].
