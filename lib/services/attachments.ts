import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Upload } from "@/lib/uploads";

/**
 * Attachments are stored in Postgres (ADR-007). List queries never select the
 * `data` column; only the download reads the bytes.
 */
const metaSelect = {
  id: true,
  filename: true,
  mimeType: true,
  sizeBytes: true,
  createdAt: true,
  uploadedBy: { select: { id: true, name: true } },
} satisfies Prisma.AttachmentSelect;

export async function listAttachments(documentId: string) {
  return prisma.attachment.findMany({
    where: { documentId },
    select: metaSelect,
    orderBy: { createdAt: "desc" },
  });
}

export async function createAttachment(documentId: string, uploadedById: string, upload: Upload) {
  return prisma.attachment.create({
    data: {
      documentId,
      uploadedById,
      filename: upload.filename,
      mimeType: upload.mime,
      sizeBytes: upload.bytes.length,
      data: new Uint8Array(upload.bytes),
    },
    select: metaSelect,
  });
}

export async function getAttachmentFile(id: string) {
  return prisma.attachment.findUniqueOrThrow({
    where: { id },
    select: { filename: true, mimeType: true, sizeBytes: true, data: true },
  });
}

export async function deleteAttachment(id: string) {
  await prisma.attachment.delete({ where: { id } });
}
