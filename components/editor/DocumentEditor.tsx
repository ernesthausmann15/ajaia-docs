"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { api, ApiError } from "@/lib/api-client";
import type { Access, DocumentDetail } from "@/lib/types";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ShareDialog } from "@/components/share/ShareDialog";
import { AttachmentsPanel } from "@/components/docs/AttachmentsPanel";
import { useCurrentUser } from "@/components/CurrentUser";
import type { AttachmentMeta } from "@/lib/types";
import { btn } from "@/components/ui/styles";
import { EditorPage, useDocEditor } from "./Editor";
import { Toolbar } from "./Toolbar";
import { SaveStatus } from "./SaveStatus";
import { TitleInput } from "./TitleInput";
import { ImportButton } from "./ImportButton";
import { DownloadMenu } from "./DownloadMenu";
import { useDocumentSaver } from "./useDocumentSaver";

type Loaded = { document: DocumentDetail; access: Access };

/** Loads the document, then hands it to the editor. Handles 404 and load errors. */
export function DocumentEditor({ id }: { id: string }) {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    api<Loaded>(`/api/documents/${id}`)
      .then((d) => !cancelled && setData(d))
      .catch((e) => {
        if (cancelled) return;
        if (e instanceof ApiError) setError({ status: e.status, message: e.message });
        else setError({ status: 0, message: "Couldn't load the document" });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <main className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-xl font-semibold text-gray-900">
          {error.status === 404 ? "Document not found or you don't have access" : "Couldn't open this document"}
        </h1>
        <p className="mt-2 text-sm text-gray-600">
          {error.status === 404
            ? "It may have been deleted, or the owner hasn't shared it with you."
            : error.message}
        </p>
        <Link href="/" className={`${btn.primary} mt-6`}>
          Back to documents
        </Link>
      </main>
    );
  }

  if (!data) return <EditorLoading />;
  return <LoadedEditor key={data.document.id} initial={data.document} access={data.access} />;
}

function EditorLoading() {
  return (
    <main aria-busy="true" aria-label="Loading document">
      <div className="sticky top-14 z-20 h-[97px] border-b border-gray-200 bg-white" />
      <div className="px-2 py-6 sm:px-4">
        <EditorPage editor={null} />
      </div>
    </main>
  );
}

function LoadedEditor({ initial, access }: { initial: DocumentDetail; access: Access }) {
  const router = useRouter();
  const toast = useToast();
  const isOwner = access === "owner";
  const [title, setTitle] = useState(initial.title);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [attachmentsOpen, setAttachmentsOpen] = useState(false);
  const [attachmentCount, setAttachmentCount] = useState<number | null>(null);
  const me = useCurrentUser();

  // Show the document title in the browser tab.
  useEffect(() => {
    document.title = `${title} - Ajaia Docs`;
    return () => {
      document.title = "Ajaia Docs";
    };
  }, [title]);

  useEffect(() => {
    api<{ attachments: AttachmentMeta[] }>(`/api/documents/${initial.id}/attachments`)
      .then((r) => setAttachmentCount(r.attachments.length))
      .catch(() => undefined);
  }, [initial.id]);

  // The saver needs the editor's content and the editor needs the saver's
  // onChange, so the saver reads the editor through a ref.
  const editorRef = useRef<Editor | null>(null);
  const getContent = useCallback(() => editorRef.current?.getJSON(), []);
  const saver = useDocumentSaver(initial.id, initial.updatedAt, getContent);
  const editor = useDocEditor(initial.content, saver.onChange);
  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  async function rename(next: string) {
    const doc = await saver.saveTitle(next);
    setTitle(doc.title);
  }

  async function deleteDoc() {
    try {
      await api(`/api/documents/${initial.id}`, { method: "DELETE" });
      toast.success(`Deleted "${title}"`);
      router.push("/");
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Couldn't delete the document");
    }
  }

  return (
    <main>
      <div className="sticky top-14 z-20 border-b border-gray-200 bg-white">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 pt-2 sm:px-4">
          <Link
            href="/"
            aria-label="Back to documents"
            title="Back to documents"
            className="rounded p-1 text-gray-500 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true"><path fill="currentColor" d="M12.7 4.3 7 10l5.7 5.7-1.4 1.4L4.2 10l7.1-7.1z" /></svg>
          </Link>
          <TitleInput value={title} editable={isOwner} onRename={rename} />
          <SaveStatus state={saver.state} onRetry={saver.retry} />
          <div className="ml-auto flex items-center gap-2">
            <DownloadMenu docId={initial.id} flush={saver.flush} />
            <button
              type="button"
              className={btn.ghost}
              aria-expanded={attachmentsOpen}
              onClick={() => setAttachmentsOpen((o) => !o)}
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M13.5 5.5v8a3.5 3.5 0 0 1-7 0V5a2.5 2.5 0 0 1 5 0v8a1 1 0 0 1-2 0V6H8v7a2.5 2.5 0 0 0 5 0V5a4 4 0 0 0-8 0v8.5a5 5 0 0 0 10 0v-8z" /></svg>
              Attachments{attachmentCount ? ` (${attachmentCount})` : ""}
            </button>
            {isOwner && (
              <>
                <button type="button" className={btn.ghost} onClick={() => setConfirmDelete(true)}>
                  Delete
                </button>
                <button type="button" className={btn.primary} onClick={() => setShareOpen(true)}>
                  <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6m0 1.5c-2.7 0-6 1.3-6 3.5V16h12v-2c0-2.2-3.3-3.5-6-3.5M15 7h-1.5v2h-2v1.5h2v2H15v-2h2V9h-2z" /></svg>
                  Share
                </button>
              </>
            )}
          </div>
        </div>
        <div className="px-3 py-1.5 sm:px-4">
          {editor && (
            <Toolbar editor={editor}>
              <span className="mx-1 h-5 w-px bg-gray-200" aria-hidden="true" />
              <ImportButton editor={editor} docId={initial.id} />
            </Toolbar>
          )}
        </div>
      </div>

      {!isOwner && (
        <div className="border-b border-violet-200 bg-violet-50 px-4 py-2 text-center text-sm text-violet-900">
          Shared with you by <strong>{initial.owner.name}</strong>. You can edit.
        </div>
      )}
      {saver.state === "conflict" && (
        <div role="alert" className="flex flex-wrap items-center justify-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
          <span>This doc changed elsewhere. Reload to see the latest.</span>
          <button type="button" className={btn.secondary} onClick={() => window.location.reload()}>
            Reload
          </button>
          <button type="button" className={btn.ghost} onClick={() => void saver.overwrite().catch(() => undefined)}>
            Keep my version
          </button>
        </div>
      )}
      {saver.state === "lost-access" && (
        <div role="alert" className="border-b border-red-200 bg-red-50 px-4 py-2 text-center text-sm text-red-800">
          You no longer have access to this document, so your changes can&apos;t be saved.
        </div>
      )}

      <div className="flex flex-col-reverse lg:flex-row">
        <div className="min-w-0 flex-1 px-2 py-6 sm:px-4">
          <EditorPage editor={editor} />
        </div>
        {attachmentsOpen && (
          <AttachmentsPanel
            docId={initial.id}
            access={access}
            currentUserId={me.id}
            onClose={() => setAttachmentsOpen(false)}
            onCount={setAttachmentCount}
          />
        )}
      </div>

      {isOwner && (
        <ShareDialog
          open={shareOpen}
          onClose={() => setShareOpen(false)}
          docId={initial.id}
          docTitle={title}
          owner={initial.owner}
        />
      )}
      <ConfirmDialog
        open={confirmDelete}
        title="Delete document?"
        message={
          <>
            <strong>{title}</strong> will be deleted for everyone it is shared with, together with its attachments.
            This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete"
        onConfirm={deleteDoc}
        onClose={() => setConfirmDelete(false)}
      />
    </main>
  );
}
