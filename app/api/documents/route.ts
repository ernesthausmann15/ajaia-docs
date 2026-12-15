import { NextResponse } from "next/server";
import { readJson, withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { createDocSchema } from "@/lib/validation";
import { createDocument, listDocumentsForUser } from "@/lib/services/documents";

/** Dashboard lists: { owned, shared }. */
export const GET = withErrors(async (req) => {
  const user = await requireUser(req);
  return NextResponse.json(await listDocumentsForUser(user.id));
});

/** New empty document, owned by the caller. */
export const POST = withErrors(async (req) => {
  const user = await requireUser(req);
  const { title } = createDocSchema.parse(await readJson(req, { optional: true }));
  const document = await createDocument(user.id, { title });
  return NextResponse.json({ document }, { status: 201 });
});
