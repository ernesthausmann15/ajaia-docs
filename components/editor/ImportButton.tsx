"use client";

import type { Editor } from "@tiptap/react";
import { useState } from "react";
import { ApiError } from "@/lib/api-client";
import { IMPORT_ACCEPT, uploadFile } from "@/lib/upload-client";
import { useToast } from "@/components/ui/Toast";
import { FileButton } from "@/components/ui/FileButton";

/**
 * Imports a .txt / .md / .docx file into the open document at the cursor.
 * The server returns sanitized HTML; inserting it is a normal edit, so it can
 * be undone with Ctrl+Z and autosave stores it.
 */
export function ImportButton({ editor, docId }: { editor: Editor; docId: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function onFile(file: File) {
    // Remember the cursor: the file dialog takes focus away from the editor.
    const { from, to } = editor.state.selection;
    setBusy(true);
    try {
      const { html } = await uploadFile<{ html: string }>(`/api/documents/${docId}/import`, file, IMPORT_ACCEPT);
      editor.chain().focus().setTextSelection({ from, to }).insertContent(html).run();
      toast.success(`Imported ${file.name}`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Couldn't import the file");
    } finally {
      setBusy(false);
    }
  }

  return (
    <FileButton
      accept={IMPORT_ACCEPT}
      onFile={onFile}
      disabled={busy}
      title="Import a .txt, .md or .docx file at the cursor (max 5 MB)"
      className="flex h-8 items-center gap-1.5 rounded px-2 text-sm text-gray-700 hover:bg-gray-200 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M11 3v7.2l2.6-2.6L15 9l-5 5-5-5 1.4-1.4L9 10.2V3zM4 15h12v2H4z" /></svg>
      {busy ? "Importing…" : "Import"}
    </FileButton>
  );
}
