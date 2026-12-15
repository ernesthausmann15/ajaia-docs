import "server-only";
import { generateHTML } from "@tiptap/html/server";
import type { JSONContent } from "@tiptap/core";
import TurndownService from "turndown";
import { editorExtensions, type TipTapDoc } from "@/lib/editor-schema";

/**
 * TipTap JSON -> HTML (same extensions as the editor) -> Markdown.
 * Markdown has no underline, so <u> is kept as inline HTML. CommonMark allows
 * that, and our own .md import turns it back into underline (round trip).
 */
const turndown = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
  emDelimiter: "*",
  strongDelimiter: "**",
});
turndown.keep(["u"]);

// TipTap wraps list item text in <p>, which turndown renders as a "loose"
// list with blank lines. Render tight lists instead: "- item" / "1. item".
turndown.addRule("tightListItem", {
  filter: "li",
  replacement(content, node, options) {
    const li = node as HTMLElement;
    const parent = li.parentNode as HTMLElement;
    let prefix = `${options.bulletListMarker} `;
    if (parent.nodeName === "OL") {
      const start = Number(parent.getAttribute("start") ?? 1);
      prefix = `${start + Array.prototype.indexOf.call(parent.children, li)}. `;
    }
    const body = content
      .replace(/^\n+|\n+$/g, "")
      .replace(/\n{2,}/g, "\n")
      .replace(/\n/g, `\n${" ".repeat(prefix.length)}`);
    return prefix + body + (li.nextSibling ? "\n" : "");
  },
});

export function docToMarkdown(content: TipTapDoc): string {
  const html = generateHTML(content as JSONContent, editorExtensions);
  return turndown.turndown(html).trim() + "\n";
}

/** A file name that is safe in a Content-Disposition header. */
export function exportFilename(title: string): string {
  const base = title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "").trim().slice(0, 150) || "document";
  return `${base}.md`;
}
