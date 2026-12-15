"use client";

import type { DocSummary } from "@/lib/types";
import { DocCard, DocCardSkeleton } from "./DocCard";

export function DocList({
  title,
  description,
  docs,
  kind,
  empty,
  onDelete,
}: {
  title: string;
  description: string;
  docs: DocSummary[] | null;
  kind: "owned" | "shared";
  empty: string;
  onDelete?: (doc: DocSummary) => void;
}) {
  const headingId = `${kind}-heading`;
  return (
    <section aria-labelledby={headingId} className="mt-8">
      <div className="mb-3 flex items-baseline gap-3">
        <h2 id={headingId} className="text-lg font-semibold text-gray-900">
          {title}
        </h2>
        {docs && <span className="text-sm text-gray-500">{docs.length}</span>}
        <p className="hidden text-sm text-gray-500 sm:block">{description}</p>
      </div>
      {docs === null ? (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading documents">
          <DocCardSkeleton />
          <DocCardSkeleton />
          <DocCardSkeleton />
        </ul>
      ) : docs.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 bg-white/60 p-6 text-center text-sm text-gray-500">{empty}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((d) => (
            <DocCard key={d.id} doc={d} kind={kind} onDelete={onDelete} />
          ))}
        </ul>
      )}
    </section>
  );
}
