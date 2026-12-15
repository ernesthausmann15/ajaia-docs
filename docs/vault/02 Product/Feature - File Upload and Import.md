---
tags: [feature, required, backend]
status: planned
---
# Feature: File Upload and Import

Back to [[00 Home]] · API: [[API Contract]] · Storage: [[ADR-007 Attachments Stored in Postgres]] · Errors: [[Validation and Error Handling]]

There are three separate actions. Keep them separate in the UI so reviewers can see each one.

## 1. New document from a file
- Dashboard button: **Upload file → new document**
- `POST /api/documents/import` (multipart, field `file`)
- The title becomes the file name without its extension.

## 2. Import a file into an existing draft
- Editor toolbar button: **Import**
- `POST /api/documents/:id/import` → returns `{ html }`
- The client inserts the HTML **at the cursor** with `editor.commands.insertContent(html)`, then autosave saves it. This keeps the existing content and lets the user undo the import with Ctrl+Z.

## 3. Attach a file to a document
- Editor side panel: **Attachments** list with upload, download, and delete (uploader or owner)
- `POST /api/documents/:id/attachments`, `GET /api/attachments/:id`, `DELETE /api/attachments/:id`
- The file is stored as-is; its content is not imported.

## Conversion rules (server, `lib/import.ts`)
| Type | Allowed extensions | Converted with | Becomes |
|---|---|---|---|
| Plain text | `.txt` | split on blank lines → `<p>`, escape HTML | paragraphs |
| Markdown | `.md`, `.markdown` | `marked` → HTML, then sanitize | headings, lists, bold, italic |
| Word | `.docx` | `mammoth.convertToHtml` | headings, lists, bold, italic, underline |

Then: HTML → sanitize (`sanitize-html`, allow only the tags the editor supports) → for new docs, `generateJSON(html, extensions)` from `@tiptap/html` → save as TipTap JSON.

## Limits and validation
- Max size: **5 MB** for imports and attachments → `413 FILE_TOO_LARGE`
- Import allows only the extensions above → `415 UNSUPPORTED_FILE_TYPE`
- Attachments allow: `.txt .md .docx .pdf .png .jpg .jpeg` (same 5 MB limit)
- Check the extension **and** the content (UTF-8 decode for text; zip signature `PK` for .docx)
- Empty file → `400 EMPTY_FILE`
- A broken .docx → `422 IMPORT_FAILED` with a friendly message

## Acceptance checks
- [ ] Upload `sample.md` → new doc shows real headings and lists
- [ ] Upload `sample.docx` → bold and headings are kept
- [ ] Import into an existing doc → old content is kept, new content appears at the cursor
- [ ] Upload a `.exe` or a 6 MB file → clear error message, nothing saved
- [ ] Sample files live in `tests/fixtures/` and are used by [[Testing Strategy]]
