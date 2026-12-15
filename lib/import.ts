import "server-only";
import mammoth from "mammoth";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
// Explicit server entry point (uses happy-dom); the bare import can resolve to the browser build.
import { generateJSON } from "@tiptap/html/server";
import { editorExtensions, type TipTapDoc } from "@/lib/editor-schema";
import { AppError } from "@/lib/errors";
import type { Upload } from "@/lib/uploads";

/**
 * File -> safe HTML -> (for new documents) TipTap JSON.
 *
 *   .txt        blank lines split paragraphs, text is escaped
 *   .md         marked -> HTML
 *   .docx       mammoth -> HTML (headings, lists, bold, italic, underline)
 *
 * Every path ends in sanitizeHtml with ONLY the tags the editor supports,
 * so nothing unsafe or unsupported reaches the editor or the database.
 */
const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: ["p", "br", "h1", "h2", "h3", "strong", "b", "em", "i", "u", "ul", "ol", "li"],
  allowedAttributes: { ol: ["start"] },
  // The editor has three heading levels; deeper headings become H3.
  transformTags: { h4: "h3", h5: "h3", h6: "h3" },
  // Unsupported tags (links, code, tables, ...) are dropped but their text is kept.
  // script/style/etc. are removed with their content (sanitize-html default).
};

export function sanitize(html: string): string {
  return sanitizeHtml(html, SANITIZE).trim();
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function textToHtml(text: string): string {
  return text
    .replace(/^﻿/, "") // byte order mark
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${block.split("\n").map(escapeHtml).join("<br>")}</p>`)
    .join("");
}

async function docxToHtml(bytes: Buffer): Promise<string> {
  try {
    const { value } = await mammoth.convertToHtml(
      { buffer: bytes },
      // mammoth ignores underline unless told to keep it.
      { styleMap: ["u => u"] },
    );
    return value;
  } catch {
    throw new AppError(422, "IMPORT_FAILED", "This .docx file couldn't be read. It may be damaged or not a Word document.");
  }
}

/** Converts an upload (already validated by readUpload) to sanitized HTML. */
export async function fileToHtml(upload: Upload): Promise<string> {
  let html: string;
  if (upload.ext === ".docx") {
    html = await docxToHtml(upload.bytes);
  } else {
    const text = new TextDecoder("utf-8").decode(upload.bytes);
    html = upload.ext === ".txt" ? textToHtml(text) : (marked.parse(text, { async: false, gfm: true }) as string);
  }
  return sanitize(html);
}

/** Sanitized HTML -> TipTap JSON, with the same extensions as the editor. */
export function htmlToDoc(html: string): TipTapDoc {
  return generateJSON(html, editorExtensions) as TipTapDoc;
}
