"use client";

import Link from "next/link";
import { useEffect } from "react";
import { btn } from "@/components/ui/styles";

/** Error boundary for the editor page. */
export default function EditorError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-xl font-semibold text-gray-900">Something went wrong. Reload.</h1>
      <p className="mt-2 text-sm text-gray-600">The editor hit an unexpected error. Your last saved version is safe.</p>
      <div className="mt-6 flex justify-center gap-2">
        <button type="button" className={btn.primary} onClick={() => window.location.reload()}>
          Reload
        </button>
        <Link href="/" className={btn.secondary}>
          Back to documents
        </Link>
      </div>
    </main>
  );
}
