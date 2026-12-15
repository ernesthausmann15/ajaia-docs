---
tags: [adr, decision]
status: accepted
---
# ADR-003: TipTap editor, content stored as TipTap JSON

Back to [[00 Home]] · Related: [[Feature - Rich Text Editing]], [[Data Model]], [[Feature - File Upload and Import]]

**Context.** We need bold, italic, underline, headings and lists, and the formatting must come back exactly after a reload.

**Decision.** Use TipTap (built on ProseMirror). Store the editor's JSON (`editor.getJSON()`) in `Document.content` (`jsonb`). One shared extension list lives in `lib/editor-schema.ts` and is used by the client editor and by server-side conversion.

**Why**
- TipTap covers every required format with StarterKit + Underline, so little custom code is needed.
- JSON is structured: it reloads exactly, can be checked on the server, and converts to HTML or Markdown later ([[Stretch - Export to Markdown]]).
- Storing JSON instead of raw HTML avoids saving unsafe HTML and keeps only the formatting the editor supports.

**Trade-offs we accept**
- The stored format is tied to TipTap. Acceptable: `generateHTML` can convert it to HTML at any time.
- Server-side import needs `@tiptap/html` with the same extension list. If the extension lists drift apart, content can lose formatting, so both sides import one shared file.

**Rejected:** `contenteditable` with hand-written commands (fragile), Slate (more custom code), Quill (older; its Delta format is less familiar), storing Markdown (loses underline and is harder to edit as rich text).
