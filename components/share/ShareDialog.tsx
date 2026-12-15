"use client";

import { useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api-client";
import type { Share, User } from "@/lib/types";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { btn, input } from "@/components/ui/styles";

/**
 * Owner-only dialog: share by email, see who has access, remove access.
 * Shared users can open and edit the content; only the owner manages access.
 */
export function ShareDialog({
  open,
  onClose,
  docId,
  docTitle,
  owner,
  onSharesChanged,
}: {
  open: boolean;
  onClose: () => void;
  docId: string;
  docTitle: string;
  owner: User;
  onSharesChanged?: (count: number) => void;
}) {
  const toast = useToast();
  const [shares, setShares] = useState<Share[] | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    Promise.all([
      api<{ shares: Share[] }>(`/api/documents/${docId}/shares`),
      api<{ users: User[] }>("/api/users"),
    ])
      .then(([s, u]) => {
        if (cancelled) return;
        setShares(s.shares);
        setUsers(u.users);
      })
      .catch((e) => !cancelled && setError(e instanceof ApiError ? e.message : "Couldn't load who has access"));
    return () => {
      cancelled = true;
    };
  }, [open, docId]);

  // People who could still be added: not the owner, not already shared.
  const suggestions = useMemo(() => {
    const taken = new Set([owner.id, ...(shares ?? []).map((s) => s.userId)]);
    return users.filter((u) => !taken.has(u.id));
  }, [users, shares, owner.id]);

  function update(next: Share[]) {
    setShares(next);
    onSharesChanged?.(next.length);
  }

  async function share(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address");
      return;
    }
    setBusy(true);
    try {
      const { share } = await api<{ share: Share }>(`/api/documents/${docId}/shares`, {
        method: "POST",
        json: { email: value },
      });
      update([...(shares ?? []), share]);
      setEmail("");
      toast.success(`Shared with ${share.name}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't share the document");
    } finally {
      setBusy(false);
    }
  }

  async function remove(s: Share) {
    setRemoving(s.userId);
    try {
      await api(`/api/documents/${docId}/shares/${s.userId}`, { method: "DELETE" });
      update((shares ?? []).filter((x) => x.userId !== s.userId));
      toast.success(`${s.name} no longer has access`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't remove access");
    } finally {
      setRemoving(null);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={`Share "${docTitle}"`}>
      <form onSubmit={share} noValidate>
        <label htmlFor="share-email" className="mb-1 block text-sm font-medium text-gray-700">
          Add people by email
        </label>
        <div className="flex gap-2">
          <input
            id="share-email"
            type="email"
            list="share-users"
            autoComplete="off"
            placeholder="name@ajaia.test"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={input}
            autoFocus
          />
          <datalist id="share-users">
            {suggestions.map((u) => (
              <option key={u.id} value={u.email}>
                {u.name}
              </option>
            ))}
          </datalist>
          <button type="submit" className={btn.primary} disabled={busy}>
            {busy ? "Sharing…" : "Share"}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {suggestions.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
            <span>Suggestions:</span>
            {suggestions.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => {
                  setEmail(u.email);
                  setError(null);
                }}
                className="rounded-full border border-gray-300 px-2 py-0.5 text-gray-700 hover:border-blue-400 hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {u.name}
              </button>
            ))}
          </div>
        )}
      </form>

      <h3 className="mt-6 text-sm font-semibold text-gray-900">People with access</h3>
      <p className="mb-2 text-xs text-gray-500">People you share with can open and edit the content. Only you can rename, share or delete.</p>
      <ul className="divide-y divide-gray-100 rounded-md border border-gray-200">
        <li className="flex items-center justify-between px-3 py-2 text-sm">
          <span>
            <span className="font-medium text-gray-900">{owner.name} (you)</span>
            <span className="block text-xs text-gray-500">{owner.email}</span>
          </span>
          <span className="text-xs font-medium text-gray-500">Owner</span>
        </li>
        {shares === null ? (
          <li className="px-3 py-2 text-sm text-gray-500">Loading…</li>
        ) : (
          shares.map((s) => (
            <li key={s.userId} className="flex items-center justify-between px-3 py-2 text-sm">
              <span>
                <span className="font-medium text-gray-900">{s.name}</span>
                <span className="block text-xs text-gray-500">{s.email}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="text-xs text-gray-500">Can edit</span>
                <button
                  type="button"
                  onClick={() => remove(s)}
                  disabled={removing === s.userId}
                  aria-label={`Remove access for ${s.name}`}
                  className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50"
                >
                  {removing === s.userId ? "Removing…" : "Remove"}
                </button>
              </span>
            </li>
          ))
        )}
      </ul>
      <div className="mt-5 flex justify-end">
        <button type="button" className={btn.secondary} onClick={onClose}>
          Done
        </button>
      </div>
    </Dialog>
  );
}
