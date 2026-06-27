import ModalDialog from './ModalDialog';

export default function ConfirmDialog({
  title,
  subtitle,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  confirmTone = 'danger',
  onConfirm,
  onCancel,
  loading = false,
}) {
  return (
    <ModalDialog
      title={title}
      subtitle={subtitle}
      onClose={onCancel}
      footer={
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-[14px] border border-[var(--line)] bg-white px-5 py-3 text-[16px] font-semibold text-[var(--text-main)] transition hover:bg-[#faf6ef]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`rounded-[14px] px-5 py-3 text-[16px] font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70 ${
              confirmTone === 'danger' ? 'bg-[#d86a5c]' : 'bg-[var(--accent)]'
            }`}
          >
            {loading ? `${confirmLabel}…` : confirmLabel}
          </button>
        </div>
      }
    >
      <p className="text-[16px] text-[var(--text-main)]">{message}</p>
    </ModalDialog>
  );
}
