import { NextResponse } from "next/server";
import { withErrors } from "@/lib/errors";
import { clearSessionCookie, requireUser } from "@/lib/session";

export const POST = withErrors(async (req) => {
  await requireUser(req);
  const res = new NextResponse(null, { status: 204 });
  clearSessionCookie(req, res);
  return res;
});
