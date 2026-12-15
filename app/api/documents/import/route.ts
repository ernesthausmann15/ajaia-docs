import { NextResponse } from "next/server";
import { withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { IMPORT_EXTENSIONS, readUpload } from "@/lib/uploads";
import { fileToHtml, htmlToDoc } from "@/lib/import";
import { createDocument } from "@/lib/services/documents";

/** New document from a .txt / .md / .docx file. The title is the file name. */
export const POST = withErrors(async (req) => {
  const user = await requireUser(req);
  const upload = await readUpload(req, IMPORT_EXTENSIONS);
  const content = htmlToDoc(await fileToHtml(upload));
  const title = upload.basename.slice(0, 200) || "Untitled document";
  const document = await createDocument(user.id, { title, content });
  return NextResponse.json({ document }, { status: 201 });
});
