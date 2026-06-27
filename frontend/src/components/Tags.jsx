export function AddOnTag({ children }) {
  return (
    <span className="rounded-full bg-[#efe1c3] px-3 py-1 text-[13px] font-semibold text-[#9d7a52]">
      {children}
    </span>
  );
}

export function AvailabilityTag({ children, tone = 'success' }) {
  const styles =
    tone === 'success'
      ? 'bg-[#d5f6e7] text-[#2c8960]'
      : 'bg-[#f5d8d3] text-[#bd6964]';
  return <span className={`rounded-full px-3 py-1 text-[14px] font-semibold ${styles}`}>{children}</span>;
}
