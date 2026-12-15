import { NextResponse } from "next/server";
import { readJson, withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { getDocumentForUser } from "@/lib/access";
import { parseId, shareSchema } from "@/lib/validation";
import { addShare, listShares } from "@/lib/services/shares";

type Params = { id: string };

/** Who has access (owner only). */
export const GET = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  await getDocumentForUser(user.id, id, "manage");
  return NextResponse.json({ shares: await listShares(id) });
});

/** Give another user access by email (owner only). */
export const POST = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const id = parseId((await params).id);
  await getDocumentForUser(user.id, id, "manage");
  const { email } = shareSchema.parse(await readJson(req));
  const share = await addShare(id, user.id, email);
  return NextResponse.json({ share }, { status: 201 });
});
