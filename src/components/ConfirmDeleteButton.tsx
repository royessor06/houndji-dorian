import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

interface ConfirmDeleteButtonProps {
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
  ariaLabel?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

/**
 * Inline two-step delete confirmation button to avoid browser `window.confirm`
 * dialogs inside embedded preview iframes.
 */
export const ConfirmDeleteButton: React.FC<ConfirmDeleteButtonProps> = ({
  onConfirm,
  disabled = false,
  ariaLabel = 'Supprimer',
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
}) => {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      setConfirming(false);
    } finally {
      setBusy(false);
    }
  };

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={disabled || busy}
          className="px-2 py-1 text-[11px] font-medium rounded-md bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 transition-colors"
        >
          {busy ? '…' : confirmLabel}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={busy}
          className="px-2 py-1 text-[11px] font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          {cancelLabel}
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      disabled={disabled}
      aria-label={ariaLabel}
      title={ariaLabel}
      className="p-1.5 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-50 transition-colors"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
};
