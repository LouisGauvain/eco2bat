'use client';

import { useEffect, useRef } from 'react';

/**
 * Popup de confirmation du back-office, à la place du `confirm()` du
 * navigateur (dont l'aspect varie selon le navigateur et inquiète le client).
 *
 * S'appuie sur l'élément `<dialog>` natif : piège du focus, touche Échap et
 * fond assombri sont gérés par le navigateur.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      // Échap ferme le dialog nativement : on synchronise l'état parent.
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      // Clic sur le fond (hors de la boîte) = annuler.
      onClick={(event) => {
        if (event.target === ref.current) onCancel();
      }}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg bg-white p-0 shadow-xl backdrop:bg-ink-900/40"
    >
      <div className="p-6">
        <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
        {message && <div className="mt-2 text-sm text-ink-600">{message}</div>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            autoFocus
            className="rounded-md border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-md px-4 py-2 text-sm font-medium text-white ${
              danger ? 'bg-red-600 hover:bg-red-700' : 'bg-leaf-600 hover:bg-leaf-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
