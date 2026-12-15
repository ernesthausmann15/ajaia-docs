import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/errors";

/**
 * The ONLY place that decides who can do what with a document.
 * Rule table: docs/vault/03 Architecture/Access Control Logic.md
 *
 *   need     | owner | shared user | anyone else
 *   view     |  yes  |    yes      |    404
 *   edit     |  yes  |    yes      |    404
 *   manage   |  yes  |    403      |    404
 *
 * 404 for strangers: a 403 would reveal that the document exists.
 * 403 for shared users: they can already see it, so "not allowed" is clearer.
 * `view` and `edit` are the same check today; they stay separate so a VIEWER
 * role can be added by changing this one function.
 */
export type Access = "owner" | "editor";
export type Need = "view" | "edit" | "manage";

export async function getDocumentForUser(userId: string, docId: string, need: Need) {
  const doc = await prisma.document.findUnique({
    where: { id: docId },
    include: { shares: { where: { userId }, select: { role: true } } },
  });
  if (!doc) throw new AppError(404, "NOT_FOUND", "Document not found");

  const access: Access | null =
    doc.ownerId === userId ? "owner" : doc.shares.length ? "editor" : null;

  if (!access) throw new AppError(404, "NOT_FOUND", "Document not found");
  if (need === "manage" && access !== "owner") {
    throw new AppError(403, "FORBIDDEN", "Only the owner can do this");
  }

  return { doc, access };
}

/**
 * Attachments inherit access from their document. Deleting one is allowed for
 * the document owner (any attachment) or the person who uploaded it.
 */
export async function getAttachmentForUser(userId: string, attachmentId: string, need: "view" | "delete") {
  const meta = await prisma.attachment.findUnique({
    where: { id: attachmentId },
    select: { id: true, documentId: true, uploadedById: true },
  });
  if (!meta) throw new AppError(404, "NOT_FOUND", "Attachment not found");

  let access: Access;
  try {
    ({ access } = await getDocumentForUser(userId, meta.documentId, "view"));
  } catch (e) {
    // No access to the parent doc: hide the attachment too.
    if (e instanceof AppError && e.status === 404) throw new AppError(404, "NOT_FOUND", "Attachment not found");
    throw e;
  }

  if (need === "delete" && access !== "owner" && meta.uploadedById !== userId) {
    throw new AppError(403, "FORBIDDEN", "Only the document owner or the uploader can delete this attachment");
  }
  return { attachment: meta, access };
}
