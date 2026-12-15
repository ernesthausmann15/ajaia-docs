"use client";

import { useState } from "react";
import { Dialog } from "./Dialog";
import { btn } from "./styles";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <div className="text-sm text-gray-700">{message}</div>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className={btn.secondary} onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button type="button" className={btn.danger} onClick={confirm} disabled={busy}>
          {busy ? "Working…" : confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
