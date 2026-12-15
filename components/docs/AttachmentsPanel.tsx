"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api-client";
import { ATTACHMENT_ACCEPT, uploadFile } from "@/lib/upload-client";
import { formatBytes, timeAgo } from "@/lib/format";
import type { Access, AttachmentMeta } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { FileButton } from "@/components/ui/FileButton";
import { btn } from "@/components/ui/styles";

/**
 * Files attached to the document. Stored as-is (not imported). Anyone with
 * access can upload and download; the owner can delete any file, others only
 * their own uploads (the server enforces this too).
 */
export function AttachmentsPanel({
  docId,
  access,
  currentUserId,
  onClose,
  onCount,
}: {
  docId: string;
  access: Access;
  currentUserId: string;
  onClose: () => void;
  onCount: (n: number) => void;
}) {
  const toast = useToast();
  const [items, setItems] = useState<AttachmentMeta[] | null>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    api<{ attachments: AttachmentMeta[] }>(`/api/documents/${docId}/attachments`)
      .then((r) => setItems(r.attachments))
      .catch((e) => {
        setItems([]);
        toast.error(e instanceof ApiError ? e.message : "Couldn't load attachments");
      });
  }, [docId, toast]);

  useEffect(() => {
    if (items) onCount(items.length);
  }, [items, onCount]);

  async function onFile(file: File) {
    setUploading(true);
    try {
      const { attachment } = await uploadFile<{ attachment: AttachmentMeta }>(
        `/api/documents/${docId}/attachments`,
        file,
        ATTACHMENT_ACCEPT,
      );
      setItems((cur) => [attachment, ...(cur ?? [])]);
      toast.success(`Attached ${attachment.filename}`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Couldn't attach the file");
    } finally {
      setUploading(false);
    }
  }

  async function remove(a: AttachmentMeta) {
    setDeleting(a.id);
    try {
      await api(`/api/attachments/${a.id}`, { method: "DELETE" });
      setItems((cur) => (cur ?? []).filter((x) => x.id !== a.id));
      toast.success(`Deleted ${a.filename}`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Couldn't delete the attachment");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <aside
      aria-labelledby="attachments-heading"
      className="w-full shrink-0 border-gray-200 bg-white lg:sticky lg:top-[154px] lg:h-[calc(100vh-154px)] lg:w-80 lg:overflow-y-auto lg:border-l"
    >
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <h2 id="attachments-heading" className="font-semibold text-gray-900">
          Attachments
        </h2>
        <button type="button" onClick={onClose} aria-label="Close attachments" className={btn.ghost}>
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M5.3 4 10 8.6 14.7 4 16 5.3 11.4 10l4.6 4.7-1.3 1.3-4.7-4.6L5.3 16 4 14.7 8.6 10 4 5.3z" /></svg>
        </button>
      </div>
      <div className="p-4">
        <FileButton accept={ATTACHMENT_ACCEPT} onFile={onFile} disabled={uploading} className={`${btn.secondary} w-full`}>
          <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M13.5 5.5v8a3.5 3.5 0 0 1-7 0V5a2.5 2.5 0 0 1 5 0v8a1 1 0 0 1-2 0V6H8v7a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v8.5a5 5 0 0 0 10 0v-8z" /></svg>
          {uploading ? "Uploading…" : "Attach a file"}
        </FileButton>
        <p className="mt-2 text-xs text-gray-500">.txt .md .docx .pdf .png .jpg, up to 5 MB</p>

        {items === null ? (
          <p className="mt-4 text-sm text-gray-500">Loading…</p>
        ) : items.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">No attachments yet.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {items.map((a) => {
              const canDelete = access === "owner" || a.uploadedBy.id === currentUserId;
              return (
                <li key={a.id} className="rounded-md border border-gray-200 p-3">
                  <a
                    href={`/api/attachments/${a.id}`}
                    download={a.filename}
                    className="block truncate text-sm font-medium text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    title={`Download ${a.filename}`}
                  >
                    {a.filename}
                  </a>
                  <div className="mt-1 text-xs text-gray-500">
                    {formatBytes(a.sizeBytes)} · {a.uploadedBy.name} · {timeAgo(a.createdAt)}
                  </div>
                  <div className="mt-2 flex gap-3 text-xs">
                    <a href={`/api/attachments/${a.id}`} download={a.filename} className="font-medium text-gray-700 hover:underline">
                      Download
                    </a>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => remove(a)}
                        disabled={deleting === a.id}
                        aria-label={`Delete ${a.filename}`}
                        className="font-medium text-red-600 hover:underline disabled:opacity-50"
                      >
                        {deleting === a.id ? "Deleting…" : "Delete"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
}
