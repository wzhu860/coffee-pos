export default function PageShell({ title, subtitle, action, children }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-start">
        <div>
          <h1 className="font-serif text-[34px] leading-none tracking-[-0.03em] text-[var(--text-main)] sm:text-[48px]">
            {title}
          </h1>
          {subtitle ? <p className="mt-2 text-[18px] text-[var(--muted)]">{subtitle}</p> : null}
        </div>
        {action ? <div className="w-full lg:w-auto">{action}</div> : null}
      </div>
      {children}
    </div>
  );
}
