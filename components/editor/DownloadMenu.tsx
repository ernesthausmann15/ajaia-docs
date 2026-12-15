"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { btn } from "@/components/ui/styles";

/** "Download" menu. Saves pending edits first, so the file matches the screen. */
export function DownloadMenu({ docId, flush }: { docId: string; flush: () => Promise<void> }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function downloadMarkdown() {
    setOpen(false);
    setBusy(true);
    try {
      await flush();
      // A same-origin link with Content-Disposition: attachment downloads without leaving the page.
      const a = document.createElement("a");
      a.href = `/api/documents/${docId}/export?format=md`;
      a.download = "";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch {
      toast.error("Save your changes before downloading (see the save status)");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        className={btn.ghost}
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={busy}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true"><path fill="currentColor" d="M11 3v7.2l2.6-2.6L15 9l-5 5-5-5 1.4-1.4L9 10.2V3zM4 15h12v2H4z" /></svg>
        {busy ? "Preparing…" : "Download"}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-1 w-48 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
          <button
            type="button"
            role="menuitem"
            autoFocus
            onClick={downloadMarkdown}
            className="block w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
          >
            Markdown (.md)
          </button>
        </div>
      )}
    </div>
  );
}
