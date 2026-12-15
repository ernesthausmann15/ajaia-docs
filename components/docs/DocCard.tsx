"use client";

import Link from "next/link";
import { timeAgo } from "@/lib/format";
import type { DocSummary } from "@/lib/types";

function DocIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true">
      <path fill="currentColor" d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7 1.5V9h5.5zM8 12v1.5h8V12zm0 3v1.5h8V15zm0 3v1.5h5V18z" />
    </svg>
  );
}

export function DocCard({
  doc,
  kind,
  onDelete,
}: {
  doc: DocSummary;
  kind: "owned" | "shared";
  onDelete?: (doc: DocSummary) => void;
}) {
  return (
    <li className="group relative flex flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-300 hover:shadow-md focus-within:ring-2 focus-within:ring-blue-500">
      <div className="flex items-start gap-2">
        <DocIcon />
        <h3 className="line-clamp-2 min-w-0 flex-1 font-medium text-gray-900 break-words">
          {/* The stretched link makes the whole card clickable. */}
          <Link href={`/docs/${doc.id}`} className="focus:outline-none after:absolute after:inset-0 after:content-['']">
            {doc.title}
          </Link>
        </h3>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {kind === "shared" ? (
          <>
            <span className="rounded-full bg-violet-100 px-2 py-0.5 font-medium text-violet-800">Shared</span>
            <span className="text-gray-600">Owner: {doc.owner.name}</span>
          </>
        ) : doc.sharedCount > 0 ? (
          <span className="rounded-full bg-green-100 px-2 py-0.5 font-medium text-green-800">
            Shared with {doc.sharedCount}
          </span>
        ) : (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-600">Private</span>
        )}
      </div>
      <div className="mt-auto flex items-center justify-between pt-3 text-xs text-gray-500">
        <span>Edited {timeAgo(doc.updatedAt)}</span>
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(doc)}
            aria-label={`Delete ${doc.title}`}
            className="relative z-10 rounded p-1 text-gray-400 opacity-100 hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
              <path fill="currentColor" d="M8 2h4l1 1h4v2H3V3h4zm-3 5h10l-1 11H6zm3 2v7h1.5V9zm2.5 0v7H12V9z" />
            </svg>
          </button>
        )}
      </div>
    </li>
  );
}

export function DocCardSkeleton() {
  return (
    <li className="h-[118px] animate-pulse rounded-lg border border-gray-200 bg-white p-4" aria-hidden="true">
      <div className="h-4 w-3/4 rounded bg-gray-200" />
      <div className="mt-4 h-3 w-1/3 rounded bg-gray-100" />
      <div className="mt-6 h-3 w-1/2 rounded bg-gray-100" />
    </li>
  );
}
