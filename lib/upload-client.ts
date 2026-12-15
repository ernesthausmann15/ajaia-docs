"use client";

import { api, ApiError } from "@/lib/api-client";

// Same limits as the server (lib/uploads.ts). The server is still the real check.
export const MAX_FILE_BYTES = 5 * 1024 * 1024;
export const IMPORT_ACCEPT = ".txt,.md,.markdown,.docx";
export const ATTACHMENT_ACCEPT = ".txt,.md,.docx,.pdf,.png,.jpg,.jpeg";

/** Quick checks before sending, so obvious mistakes get an instant message. */
function precheck(file: File, accept: string) {
  const ext = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase() : "";
  if (!accept.split(",").includes(ext)) {
    throw new ApiError(415, "UNSUPPORTED_FILE_TYPE", `Only ${accept.split(",").join(", ")} files are allowed`);
  }
  if (file.size === 0) throw new ApiError(400, "EMPTY_FILE", "The file is empty");
  if (file.size > MAX_FILE_BYTES) throw new ApiError(413, "FILE_TOO_LARGE", "Files can be at most 5 MB");
}

export async function uploadFile<T>(url: string, file: File, accept: string): Promise<T> {
  precheck(file, accept);
  const body = new FormData();
  body.append("file", file);
  return api<T>(url, { method: "POST", body });
}
