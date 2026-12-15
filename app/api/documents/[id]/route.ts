import { NextResponse } from "next/server";
import { readJson, withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { getDocumentForUser } from "@/lib/access";
import { parseId, patchDocSchema } from "@/lib/validation";
import { deleteDocument, getDocument, updateDocument } from "@/lib/services/documents";

type Params = { id: string };

export const GET = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  const { access } = await getDocumentForUser(user.id, id, "view");
  return NextResponse.json({ document: await getDocument(id), access });
});

/** Content: owner or shared user. Title: owner only. */
export const PATCH = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  const body = patchDocSchema.parse(await readJson(req));
  await getDocumentForUser(user.id, id, body.title !== undefined ? "manage" : "edit");
  return NextResponse.json({ document: await updateDocument(id, body) });
});

export const DELETE = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  await getDocumentForUser(user.id, id, "manage");
  await deleteDocument(id);
  return new NextResponse(null, { status: 204 });
});
