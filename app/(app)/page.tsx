"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api-client";
import type { DocSummary, DocumentDetail } from "@/lib/types";
import { DocList } from "@/components/docs/DocList";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { btn } from "@/components/ui/styles";

type Lists = { owned: DocSummary[]; shared: DocSummary[] };

export default function Dashboard() {
  const router = useRouter();
  const toast = useToast();
  const [lists, setLists] = useState<Lists | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<DocSummary | null>(null);

  const load = useCallback(async () => {
    try {
      setLoadError(null);
      setLists(await api<Lists>("/api/documents"));
    } catch (e) {
      setLoadError(e instanceof ApiError ? e.message : "Couldn't load your documents");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch on mount
    load();
  }, [load]);

  async function createDoc() {
    setCreating(true);
    try {
      const { document } = await api<{ document: DocumentDetail }>("/api/documents", { method: "POST", json: {} });
      router.push(`/docs/${document.id}`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Couldn't create the document");
      setCreating(false);
    }
  }

  async function deleteDoc() {
    if (!toDelete) return;
    try {
      await api(`/api/documents/${toDelete.id}`, { method: "DELETE" });
      toast.success(`Deleted "${toDelete.title}"`);
      setToDelete(null);
      await load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Couldn't delete the document");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-gray-900">Documents</h1>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.primary} onClick={createDoc} disabled={creating}>
            <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
              <path fill="currentColor" d="M9 4h2v5h5v2h-5v5H9v-5H4V9h5z" />
            </svg>
            {creating ? "Creating…" : "New document"}
          </button>
        </div>
      </div>

      {loadError && (
        <div role="alert" className="mt-6 flex items-center justify-between rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <span>{loadError}</span>
          <button type="button" className={btn.secondary} onClick={load}>
            Try again
          </button>
        </div>
      )}

      {!loadError && lists && lists.owned.length === 0 && lists.shared.length === 0 && (
        <p className="mt-6 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900">
          No documents yet. Create one or upload a file.
        </p>
      )}

      <DocList
        title="My documents"
        description="Documents you own"
        kind="owned"
        docs={loadError ? [] : lists?.owned ?? null}
        empty="You don't own any documents yet."
        onDelete={setToDelete}
      />
      <DocList
        title="Shared with me"
        description="Documents other people shared with you"
        kind="shared"
        docs={loadError ? [] : lists?.shared ?? null}
        empty="Nothing has been shared with you yet."
      />

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete document?"
        message={
          <>
            <strong>{toDelete?.title}</strong> will be deleted for everyone it is shared with, together with its
            attachments. This can&apos;t be undone.
          </>
        }
        confirmLabel="Delete"
        onConfirm={deleteDoc}
        onClose={() => setToDelete(null)}
      />
    </main>
  );
}
