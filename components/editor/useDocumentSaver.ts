"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api-client";
import type { DocumentDetail } from "@/lib/types";

/**
 * Autosave with optimistic concurrency (see Feature - Persistence).
 *
 *   change -> debounce 1s -> PATCH { content, baseUpdatedAt }
 *     200            -> "Saved", remember the new updatedAt
 *     409            -> stop saving, show the conflict banner
 *     network / 5xx  -> "Couldn't save. Retrying…" (backoff 1s, 2s, 4s), then "Couldn't save"
 *
 * Every write (content and title) goes through one queue, so two writes from
 * this tab never race each other and cause a false 409.
 */
export type SaveState = "saved" | "saving" | "retrying" | "failed" | "conflict" | "lost-access";

const DEBOUNCE_MS = 1000;
const MAX_RETRIES = 3;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useDocumentSaver(docId: string, initialUpdatedAt: string, getContent: () => unknown) {
  const [state, setState] = useState<SaveState>("saved");
  const baseRef = useRef(initialUpdatedAt);
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
  const versionRef = useRef(0); // bumped on every edit
  const savedVersionRef = useRef(0); // version included in the last successful save
  const stoppedRef = useRef(false); // conflict or lost access: no more autosaves
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const getContentRef = useRef(getContent);
  useEffect(() => {
    getContentRef.current = getContent;
  }, [getContent]);

  const enqueue = useCallback(<T,>(fn: () => Promise<T>): Promise<T> => {
    const run = queueRef.current.then(fn, fn);
    queueRef.current = run.catch(() => undefined);
    return run;
  }, []);

  /** One PATCH, retried on network errors and 5xx. Throws ApiError on failure. */
  const patch = useCallback(
    async (body: { title?: string; content?: unknown }, { force = false } = {}) => {
      for (let attempt = 0; ; attempt++) {
        try {
          const { document } = await api<{ document: DocumentDetail }>(`/api/documents/${docId}`, {
            method: "PATCH",
            json: force ? body : { ...body, baseUpdatedAt: baseRef.current },
          });
          baseRef.current = document.updatedAt;
          return document;
        } catch (e) {
          const err = e instanceof ApiError ? e : new ApiError(0, "NETWORK_ERROR", "Network error");
          if (err.status === 409) {
            stoppedRef.current = true;
            setState("conflict");
            throw err;
          }
          if (err.status === 404) {
            stoppedRef.current = true;
            setState("lost-access");
            throw err;
          }
          const retryable = err.status === 0 || err.status >= 500;
          if (!retryable) {
            setState("failed");
            throw err;
          }
          if (attempt >= MAX_RETRIES) {
            setState("failed");
            throw err;
          }
          setState("retrying");
          await sleep(1000 * 2 ** attempt);
        }
      }
    },
    [docId],
  );

  const saveContent = useCallback(
    (opts: { force?: boolean } = {}) =>
      enqueue(async () => {
        if (stoppedRef.current && !opts.force) return;
        const version = versionRef.current;
        if (version === savedVersionRef.current && !opts.force) return;
        setState("saving");
        await patch({ content: getContentRef.current() }, opts);
        stoppedRef.current = false;
        savedVersionRef.current = version;
        // If more edits arrived while saving, onChange already scheduled the next save.
        if (versionRef.current === version) setState("saved");
      }),
    [enqueue, patch],
  );

  /** Call on every editor change. */
  const onChange = useCallback(() => {
    versionRef.current++;
    if (stoppedRef.current) return;
    setState("saving");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void saveContent().catch(() => undefined), DEBOUNCE_MS);
  }, [saveContent]);

  /** Rename. Goes through the same queue as content saves. */
  const saveTitle = useCallback(
    (title: string) =>
      enqueue(async () => {
        if (stoppedRef.current) throw new ApiError(409, "CONFLICT", "Reload the document before renaming it");
        setState("saving");
        const doc = await patch({ title });
        setState(versionRef.current === savedVersionRef.current ? "saved" : "saving");
        return doc;
      }),
    [enqueue, patch],
  );

  /** After a conflict: replace the server copy with this tab's content. */
  const overwrite = useCallback(() => saveContent({ force: true }), [saveContent]);

  /** Save pending edits now (e.g. before exporting). Resolves when the server has them. */
  const flush = useCallback(async () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    await saveContent();
  }, [saveContent]);

  /** "Retry" after the automatic retries ran out. */
  const retry = useCallback(() => saveContent().catch(() => undefined), [saveContent]);

  useEffect(() => {
    const hasUnsaved = () => !stoppedRef.current && versionRef.current !== savedVersionRef.current;

    // Leaving the page with unsaved changes: save now and ask the browser to confirm.
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (!hasUnsaved()) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      void saveContent().catch(() => undefined);
      e.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      // Route change inside the app: the request keeps running after unmount.
      if (timerRef.current) clearTimeout(timerRef.current);
      if (hasUnsaved()) void saveContent().catch(() => undefined);
    };
  }, [saveContent]);

  return { state, onChange, saveTitle, overwrite, retry, flush };
}
