import { CloseIcon } from './Icons';

export default function ModalDialog({ title, subtitle, onClose, children, footer }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4 py-8">
      <div className="flex max-h-[calc(100vh-32px)] w-full max-w-[760px] flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_30px_90px_rgba(0,0,0,0.25)]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] bg-[#fffdf8] px-6 py-6">
          <div>
            <h2 className="font-serif text-[34px] leading-none tracking-[-0.03em] text-[var(--text-main)]">
              {title}
            </h2>
            {subtitle ? <p className="mt-2 text-[15px] font-medium text-[var(--muted)]">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--muted)]"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer ? <div className="shrink-0 border-t border-[var(--line)] bg-[#fffdf8] px-6 py-5">{footer}</div> : null}
      </div>
    </div>
  );
}
