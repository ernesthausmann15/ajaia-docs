import { NextResponse } from "next/server";
import { withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";

export const GET = withErrors(async (req) => {
  const user = await requireUser(req);
  return NextResponse.json({ user });
});
