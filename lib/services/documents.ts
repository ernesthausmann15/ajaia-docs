import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";
import { assertValidContent } from "@/lib/content";
import { EMPTY_DOC, type TipTapDoc } from "@/lib/editor-schema";

/**
 * Document business rules. Routes call these after access has been checked
 * with getDocumentForUser(); nothing here decides permissions.
 */

const summarySelect = {
  id: true,
  title: true,
  updatedAt: true,
  owner: { select: { id: true, name: true } },
  _count: { select: { shares: true } },
} satisfies Prisma.DocumentSelect;

type SummaryRow = Prisma.DocumentGetPayload<{ select: typeof summarySelect }>;

function toSummary({ _count, ...d }: SummaryRow) {
  return { ...d, sharedCount: _count.shares };
}

export type DocSummary = ReturnType<typeof toSummary>;

/** Dashboard: what the user owns, and what others shared with them. */
export async function listDocumentsForUser(userId: string) {
  const [owned, shared] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: userId },
      select: summarySelect,
      orderBy: { updatedAt: "desc" },
    }),
    prisma.document.findMany({
      where: { shares: { some: { userId } } },
      select: summarySelect,
      orderBy: { updatedAt: "desc" },
    }),
  ]);
  return { owned: owned.map(toSummary), shared: shared.map(toSummary) };
}

const documentSelect = {
  id: true,
  title: true,
  content: true,
  createdAt: true,
  updatedAt: true,
  owner: { select: { id: true, name: true, email: true } },
} satisfies Prisma.DocumentSelect;

export async function createDocument(ownerId: string, input: { title?: string; content?: TipTapDoc }) {
  const content = input.content ?? EMPTY_DOC;
  assertValidContent(content);
  return prisma.document.create({
    data: {
      ownerId,
      title: input.title ?? "Untitled document",
      content: content as Prisma.InputJsonObject,
    },
    select: documentSelect,
  });
}

export async function getDocument(docId: string) {
  return prisma.document.findUniqueOrThrow({ where: { id: docId }, select: documentSelect });
}

/**
 * Saves title and/or content. With `baseUpdatedAt`, the write only happens if
 * nobody else saved since that time (optimistic concurrency): otherwise 409,
 * instead of silently overwriting the other person's work.
 */
export async function updateDocument(
  docId: string,
  input: { title?: string; content?: TipTapDoc; baseUpdatedAt?: string },
) {
  if (input.content) assertValidContent(input.content);

  const data: Prisma.DocumentUpdateManyMutationInput = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.content !== undefined) data.content = input.content as Prisma.InputJsonObject;

  const where: Prisma.DocumentWhereInput = { id: docId };
  if (input.baseUpdatedAt) where.updatedAt = new Date(input.baseUpdatedAt);

  const { count } = await prisma.document.updateMany({ where, data });
  if (count === 0) {
    throw new AppError(409, "CONFLICT", "This document was changed elsewhere. Reload to see the latest version.");
  }
  return getDocument(docId);
}

export async function deleteDocument(docId: string) {
  // Shares and attachments go with it (onDelete: Cascade).
  await prisma.document.delete({ where: { id: docId } });
}
