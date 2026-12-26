"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";

interface ConfirmDeleteButtonProps {
  label: string;
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
}

export function ConfirmDeleteButton({
  label,
  onConfirm,
  disabled = false,
}: ConfirmDeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={async () => {
            setConfirming(false);
            await onConfirm();
          }}
          disabled={disabled}
          className="inline-flex items-center gap-1 rounded-lg border border-red-800 bg-red-950/60 px-2.5 py-1.5 text-xs font-medium text-red-200 hover:bg-red-900/60 disabled:opacity-50"
        >
          {disabled && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
          <span>Confirm</span>
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={disabled}
          className="rounded-lg border border-[var(--color-border)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-muted)] hover:bg-[var(--color-muted-surface)] hover:text-[var(--color-foreground)]"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      disabled={disabled}
      aria-label={`Delete ${label}`}
      title={`Delete ${label}`}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-muted)] transition-colors hover:border-red-900 hover:bg-red-950/40 hover:text-red-400 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)]"
    >
      {disabled ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
    </button>
  );
}
