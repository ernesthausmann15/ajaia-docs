---
tags: [feature, required, frontend]
status: planned
---
# Feature: Rich Text Editing

Back to [[00 Home]] · Decision: [[ADR-003 TipTap JSON as Document Format]] · Stack: [[Tech Stack]]

## Required formatting
| Format | Toolbar | Shortcut | TipTap piece |
|---|---|---|---|
| Bold | **B** | Ctrl/Cmd+B | StarterKit |
| Italic | *I* | Ctrl/Cmd+I | StarterKit |
| Underline | U | Ctrl/Cmd+U | Underline extension |
| Headings H1, H2, H3 | dropdown: Normal / H1 / H2 / H3 | Ctrl/Cmd+Alt+1..3 | StarterKit (levels 1–3) |
| Bulleted list | • list | Ctrl/Cmd+Shift+8 | StarterKit |
| Numbered list | 1. list | Ctrl/Cmd+Shift+7 | StarterKit |
| Undo / redo | ↶ ↷ | Ctrl/Cmd+Z / Shift+Z | StarterKit |

Markdown-style shortcuts also work (`# ` for H1, `- ` for bullets, `1. ` for numbers).

## Toolbar behaviour
- Buttons show an **active** state when the cursor sits in formatted text.
- Toolbar stays at the top while scrolling.
- Shared users with access get the same editor (shared access means edit access; see [[Feature - Sharing]]).

## Layout
- A centered "page" (about 816px wide, white, light shadow) on a grey background, so it feels like a document.
- Clear typography: body 16px, H1 28px, H2 22px, H3 18px.

## Saving
- `onUpdate` → debounce 1000 ms → `PATCH /api/documents/:id { content, baseUpdatedAt }`
- Save before leaving the page (`beforeunload` / route change) if there are unsaved changes.
- See [[Feature - Persistence]] for conflict handling.

## Acceptance checks
- [ ] Every format above can be applied, removed, and is still there after a refresh
- [ ] Pasting from a web page keeps only the supported formats (TipTap drops the rest)
- [ ] Keyboard-only use works (Tab moves to toolbar, shortcuts work)
