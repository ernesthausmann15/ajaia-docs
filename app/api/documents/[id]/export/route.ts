import { NextResponse } from "next/server";
import { withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { getDocumentForUser } from "@/lib/access";
import { exportQuerySchema, parseId } from "@/lib/validation";
import { getDocument } from "@/lib/services/documents";
import { docToMarkdown, exportFilename } from "@/lib/export";
import type { TipTapDoc } from "@/lib/editor-schema";

/** Download the document as Markdown (anyone with access). */
export const GET = withErrors<{ id: string }>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  exportQuerySchema.parse({ format: req.nextUrl.searchParams.get("format") ?? undefined });
  await getDocumentForUser(user.id, id, "view");

  const doc = await getDocument(id);
  const filename = exportFilename(doc.title);
  const ascii = filename.replace(/[^\x20-\x7e]/g, "_");
  return new NextResponse(docToMarkdown(doc.content as TipTapDoc), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Cache-Control": "private, no-store",
    },
  });
});
