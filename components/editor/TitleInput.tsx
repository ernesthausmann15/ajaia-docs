"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api-client";
import { useToast } from "@/components/ui/Toast";

/**
 * Inline title. Saves on blur or Enter, Escape cancels. An empty or too-long
 * title shows an error and reverts. Shared users see the title read-only.
 */
export function TitleInput({
  value,
  editable,
  onRename,
}: {
  value: string;
  editable: boolean;
  onRename: (title: string) => Promise<void>;
}) {
  const toast = useToast();
  const [draft, setDraft] = useState(value);
  const [synced, setSynced] = useState(value);
  // Follow outside changes to the title (e.g. after a save) while not editing.
  if (value !== synced) {
    setSynced(value);
    setDraft(value);
  }

  if (!editable) {
    return (
      <h1 className="min-w-0 max-w-full truncate px-2 py-1 text-lg font-medium text-gray-900" title="Only the owner can rename this document">
        {value}
      </h1>
    );
  }

  async function commit() {
    const next = draft.trim();
    if (next === value) {
      setDraft(value);
      return;
    }
    if (next.length === 0 || next.length > 200) {
      toast.error("Title must be 1–200 characters");
      setDraft(value);
      return;
    }
    try {
      await onRename(next);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "Couldn't rename the document");
      setDraft(value);
    }
  }

  return (
    <input
      aria-label="Document title"
      value={draft}
      maxLength={200}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") {
          setDraft(value);
          // Let the state update land before blurring, so blur doesn't save the old draft.
          requestAnimationFrame(() => (e.target as HTMLInputElement).blur());
        }
      }}
      className="min-w-0 max-w-[min(32rem,100%)] flex-1 rounded border border-transparent px-2 py-1 text-lg font-medium text-gray-900 hover:border-gray-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
    />
  );
}
