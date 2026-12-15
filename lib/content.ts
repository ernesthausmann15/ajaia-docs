import "server-only";
import { getSchema } from "@tiptap/core";
import { Node } from "@tiptap/pm/model";
import { editorExtensions, type TipTapDoc } from "@/lib/editor-schema";
import { AppError } from "@/lib/errors";

/** ProseMirror schema built from the same extension list the browser editor uses. */
export const editorSchema = getSchema(editorExtensions);

/**
 * zod checks the shape; this checks the structure against the real editor
 * schema (e.g. a heading can't hold a list, a list holds list items). Content
 * that passes here is guaranteed to open in the editor.
 */
export function assertValidContent(content: TipTapDoc): void {
  try {
    Node.fromJSON(editorSchema, content).check();
  } catch {
    throw new AppError(400, "VALIDATION_ERROR", "Content does not match the editor format", { field: "content" });
  }
}
