"use client";

import type { SaveState } from "./useDocumentSaver";

export function SaveStatus({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
  const base = "flex items-center gap-1.5 text-xs whitespace-nowrap";
  switch (state) {
    case "saved":
      return (
        <span role="status" className={`${base} text-gray-500`}>
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden="true"><path fill="currentColor" d="m8 13.6-3.6-3.6L3 11.4l5 5 9-9L15.6 6z" /></svg>
          Saved
        </span>
      );
    case "saving":
      return <span role="status" className={`${base} text-gray-500`}>Saving…</span>;
    case "retrying":
      return <span role="status" className={`${base} text-red-600`}>Couldn&apos;t save. Retrying…</span>;
    case "failed":
      return (
        <span role="status" className={`${base} text-red-600`}>
          Couldn&apos;t save.
          <button type="button" onClick={onRetry} className="font-medium underline hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500">
            Retry
          </button>
        </span>
      );
    case "conflict":
      return <span role="status" className={`${base} font-medium text-amber-700`}>Not saved: changed elsewhere</span>;
    case "lost-access":
      return <span role="status" className={`${base} font-medium text-red-600`}>Not saved: no access</span>;
  }
}
