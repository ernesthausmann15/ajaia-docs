import "server-only";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { AppError } from "@/lib/errors";

/**
 * Reading and checking uploaded files. Checks both the extension AND the
 * content (signature bytes, or valid UTF-8 for text), so a renamed .exe is
 * rejected. See Feature - File Upload and Import.
 */
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

type Kind = "text" | "docx" | "pdf" | "png" | "jpeg";

const TYPES: Record<string, { kind: Kind; mime: string }> = {
  ".txt": { kind: "text", mime: "text/plain; charset=utf-8" },
  ".md": { kind: "text", mime: "text/markdown; charset=utf-8" },
  ".markdown": { kind: "text", mime: "text/markdown; charset=utf-8" },
  ".docx": { kind: "docx", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  ".pdf": { kind: "pdf", mime: "application/pdf" },
  ".png": { kind: "png", mime: "image/png" },
  ".jpg": { kind: "jpeg", mime: "image/jpeg" },
  ".jpeg": { kind: "jpeg", mime: "image/jpeg" },
};

export const IMPORT_EXTENSIONS = [".txt", ".md", ".markdown", ".docx"];
export const ATTACHMENT_EXTENSIONS = [".txt", ".md", ".docx", ".pdf", ".png", ".jpg", ".jpeg"];

export type Upload = {
  filename: string;
  /** File name without its extension, used as a document title. */
  basename: string;
  ext: string;
  mime: string;
  bytes: Buffer;
};

const uploadSchema = z.object({
  file: z.instanceof(File, { message: "Choose a file to upload" }),
});

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot).toLowerCase() : "";
}

/** Keep only the last path part, drop control characters, cap the length. */
function cleanFilename(name: string): string {
  const base = name.split(/[\\/]/).pop()!.replace(/[\u0000-\u001f\u007f"]/g, "").trim();
  if (base.length <= 200) return base || "file";
  const ext = extensionOf(base);
  return base.slice(0, 200 - ext.length) + ext;
}

const startsWith = (b: Buffer, sig: number[]) => sig.every((byte, i) => b[i] === byte);

function contentMatches(kind: Kind, bytes: Buffer): boolean {
  switch (kind) {
    case "text":
      try {
        new TextDecoder("utf-8", { fatal: true }).decode(bytes);
        return !bytes.includes(0); // NUL bytes mean binary, even if it decodes
      } catch {
        return false;
      }
    case "docx":
      return startsWith(bytes, [0x50, 0x4b, 0x03, 0x04]); // "PK\x03\x04" (zip)
    case "pdf":
      return startsWith(bytes, [0x25, 0x50, 0x44, 0x46]); // "%PDF"
    case "png":
      return startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "jpeg":
      return startsWith(bytes, [0xff, 0xd8, 0xff]);
  }
}

/**
 * Reads the multipart field `file` and validates it.
 *   no file            -> 400 VALIDATION_ERROR
 *   empty              -> 400 EMPTY_FILE
 *   over 5 MB          -> 413 FILE_TOO_LARGE
 *   wrong ext/content  -> 415 UNSUPPORTED_FILE_TYPE
 */
export async function readUpload(req: NextRequest, allowed: string[]): Promise<Upload> {
  // Refuse clearly oversized requests before reading them into memory.
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_FILE_BYTES + 64 * 1024) throw tooLarge();

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new AppError(400, "VALIDATION_ERROR", "Send the file as multipart/form-data in a field named \"file\"");
  }
  const { file } = uploadSchema.parse({ file: form.get("file") });

  if (file.size === 0) throw new AppError(400, "EMPTY_FILE", "The file is empty");
  if (file.size > MAX_FILE_BYTES) throw tooLarge();

  const filename = cleanFilename(file.name);
  const ext = extensionOf(filename);
  const type = TYPES[ext];
  if (!type || !allowed.includes(ext)) {
    throw new AppError(415, "UNSUPPORTED_FILE_TYPE", `Only ${allowed.join(", ")} files are allowed`, {
      allowed,
    });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!contentMatches(type.kind, bytes)) {
    throw new AppError(415, "UNSUPPORTED_FILE_TYPE", `This file's content doesn't look like a ${ext} file`);
  }

  return { filename, basename: filename.slice(0, filename.length - ext.length).trim(), ext, mime: type.mime, bytes };
}

function tooLarge() {
  return new AppError(413, "FILE_TOO_LARGE", "Files can be at most 5 MB");
}
