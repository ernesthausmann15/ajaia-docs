import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";

/**
 * Sharing rules. Routes only call these after getDocumentForUser(..., "manage"),
 * i.e. the caller is the document owner. The owner is never stored as a share.
 */

const shareSelect = {
  role: true,
  user: { select: { id: true, name: true, email: true } },
} satisfies Prisma.DocumentShareSelect;

function toShare(s: Prisma.DocumentShareGetPayload<{ select: typeof shareSelect }>) {
  return { userId: s.user.id, name: s.user.name, email: s.user.email, role: s.role };
}

export async function listShares(documentId: string) {
  const rows = await prisma.documentShare.findMany({
    where: { documentId },
    select: shareSelect,
    orderBy: { createdAt: "asc" },
  });
  return rows.map(toShare);
}

export async function addShare(documentId: string, callerId: string, email: string) {
  const target = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!target) throw new AppError(404, "USER_NOT_FOUND", `No user with the email ${email}`);
  if (target.id === callerId) {
    throw new AppError(400, "CANNOT_SHARE_WITH_SELF", "You already own this document");
  }

  try {
    const row = await prisma.documentShare.create({
      data: { documentId, userId: target.id },
      select: shareSelect,
    });
    return toShare(row);
  } catch (e) {
    // The unique (documentId, userId) constraint is the real guard against duplicates.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new AppError(409, "ALREADY_SHARED", `${email} already has access`);
    }
    throw e;
  }
}

export async function removeShare(documentId: string, userId: string) {
  const { count } = await prisma.documentShare.deleteMany({ where: { documentId, userId } });
  if (count === 0) throw new AppError(404, "NOT_FOUND", "This person doesn't have access");
}
