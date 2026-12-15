import { NextResponse } from "next/server";
import { withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";
import { getDocumentForUser } from "@/lib/access";
import { parseId } from "@/lib/validation";
import { removeShare } from "@/lib/services/shares";

type Params = { id: string; userId: string };

/** Remove someone's access (owner only). */
export const DELETE = withErrors<Params>(async (req, { params }) => {
  const user = await requireUser(req);
  const p = await params;
  const id = parseId(p.id);
  await getDocumentForUser(user.id, id, "manage");
  await removeShare(id, parseId(p.userId, "Share"));
  return new NextResponse(null, { status: 204 });
});
