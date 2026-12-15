import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withErrors } from "@/lib/errors";

export const dynamic = "force-dynamic";

// No auth: Render uses this as the health check.
export const GET = withErrors(async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, db: "up" });
  } catch (e) {
    console.error("Health check: database unreachable", e);
    return NextResponse.json({ ok: false, db: "down" }, { status: 503 });
  }
});
