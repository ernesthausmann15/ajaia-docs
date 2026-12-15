import { NextResponse } from "next/server";
import { withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { getDocumentForUser } from "@/lib/access";
import { parseId } from "@/lib/validation";
import { ATTACHMENT_EXTENSIONS, readUpload } from "@/lib/uploads";
import { createAttachment, listAttachments } from "@/lib/services/attachments";

type Params = { id: string };

export const GET = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  await getDocumentForUser(user.id, id, "view");
  return NextResponse.json({ attachments: await listAttachments(id) });
});

export const POST = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  await getDocumentForUser(user.id, id, "edit");
  const upload = await readUpload(req, ATTACHMENT_EXTENSIONS);
  const attachment = await createAttachment(id, user.id, upload);
  return NextResponse.json({ attachment }, { status: 201 });
});
