import StarterKit from "@tiptap/starter-kit";
import type { Extensions } from "@tiptap/core";

/**
 * The ONE extension list for the editor (ADR-003). Used by the browser editor
 * and by server-side conversion (import, validation, export), so both sides
 * always agree on which formats exist.
 *
 * Supported: paragraphs, H1-H3, bold, italic, underline, bulleted and numbered
 * lists, hard breaks, undo/redo. Everything else is switched off on purpose
 * (see Scope and Non-Goals). TipTap v3's StarterKit already includes Underline.
 */
export const editorExtensions: Extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    blockquote: false,
    code: false,
    codeBlock: false,
    horizontalRule: false,
    link: false,
    strike: false,
  }),
];

/** Node and mark names the schema above produces. Used by zod and the sanitizer. */
export const NODE_TYPES = [
  "doc",
  "paragraph",
  "heading",
  "text",
  "bulletList",
  "orderedList",
  "listItem",
  "hardBreak",
] as const;
export const MARK_TYPES = ["bold", "italic", "underline"] as const;

export type TipTapDoc = { type: "doc"; content?: unknown[] };

export const EMPTY_DOC: TipTapDoc = { type: "doc", content: [{ type: "paragraph" }] };
