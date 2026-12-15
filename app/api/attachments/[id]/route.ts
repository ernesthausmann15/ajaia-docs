import { NextResponse } from "next/server";
import { withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { getAttachmentForUser } from "@/lib/access";
import { parseId } from "@/lib/validation";
import { deleteAttachment, getAttachmentFile } from "@/lib/services/attachments";

type Params = { id: string };

/** Download. Always sent as an attachment (never rendered inline) with nosniff. */
export const GET = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id, "Attachment");
  await getAttachmentForUser(user.id, id, "view");
  const file = await getAttachmentFile(id);
  const ascii = file.filename.replace(/[^\x20-\x7e]/g, "_");
  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.sizeBytes),
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
});

/** Delete: the document owner (any attachment) or the uploader (their own). */
export const DELETE = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id, "Attachment");
  await getAttachmentForUser(user.id, id, "delete");
  await deleteAttachment(id);
  return new NextResponse(null, { status: 204 });
});
