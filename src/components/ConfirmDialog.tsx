type ConfirmDialogProps = {
  confirmLabel: string;
  description: string;
  errorMessage?: string | null;
  isOpen: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
};

export function ConfirmDialog({
  confirmLabel,
  description,
  errorMessage,
  isOpen,
  isSubmitting,
  onCancel,
  onConfirm,
  title,
}: ConfirmDialogProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="panel w-full max-w-md p-6">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.2em] text-rose-300/70">Confirm action</p>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <p className="text-sm text-slate-400">{description}</p>
        </div>

        {errorMessage ? <div className="notice-error mt-4">{errorMessage}</div> : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button className="button-secondary" onClick={onCancel} type="button">
            Cancel
          </button>
          <button className="button-danger" disabled={isSubmitting} onClick={onConfirm} type="button">
            {isSubmitting ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
