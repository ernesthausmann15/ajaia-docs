import { NextResponse } from "next/server";
import { AppError, withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { getDocumentForUser } from "@/lib/access";
import { parseId } from "@/lib/validation";
import { IMPORT_EXTENSIONS, readUpload } from "@/lib/uploads";
import { fileToHtml } from "@/lib/import";

/**
 * Converts a file to sanitized HTML for an existing document. The browser
 * inserts it at the cursor (so it can be undone) and autosave stores it.
 */
export const POST = withErrors<{ id: string }>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  await getDocumentForUser(user.id, id, "edit");
  const html = await fileToHtml(await readUpload(req, IMPORT_EXTENSIONS));
  if (!html) throw new AppError(422, "IMPORT_FAILED", "No text was found in this file");
  return NextResponse.json({ html });
});
