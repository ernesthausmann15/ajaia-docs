import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withErrors } from "@/lib/errors";
import { requireUser } from "@/lib/session";

// Used by the share picker. Only public fields, never the password hash.
export const GET = withErrors(async (req) => {
  await requireUser(req);
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ users });
});
