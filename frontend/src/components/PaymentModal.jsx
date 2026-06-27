import { useEffect, useMemo, useState } from 'react';
import { CloseIcon } from './Icons';
import { formatCurrency } from '../utils/format';

export default function PaymentModal({
  item,
  selectedAddOnIds,
  addOnGroups = [],
  loading = false,
  onToggleAddOn,
  onClose,
  onAddToCart,
  total,
}) {
  const [expandedGroups, setExpandedGroups] = useState(new Set());

  useEffect(() => {
    if (!item) {
      return;
    }
    const selectedGroupNames = addOnGroups
      .filter((group) => group.items.some((addOn) => selectedAddOnIds.has(addOn.id)))
      .map((group) => group.groupName);
    const defaultGroups = selectedGroupNames.length ? selectedGroupNames : addOnGroups.slice(0, 1).map((group) => group.groupName);
    setExpandedGroups(new Set(defaultGroups));
  }, [addOnGroups, item?.id, selectedAddOnIds]);

  const selectedAddOns = addOnGroups
    .flatMap((group) => group.items)
    .filter((addOn) => selectedAddOnIds.has(addOn.id));

  const selectedGroupCounts = useMemo(
    () =>
      new Map(
        addOnGroups.map((group) => [
          group.groupName,
          group.items.filter((addOn) => selectedAddOnIds.has(addOn.id)).length,
        ]),
      ),
    [addOnGroups, selectedAddOnIds],
  );

  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4 py-8">
      <div className="flex max-h-[calc(100vh-32px)] w-full max-w-[1120px] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_30px_90px_rgba(0,0,0,0.25)]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-6 py-6">
          <div>
            <h2 className="font-serif text-[34px] leading-none tracking-[-0.03em] text-[var(--text-main)]">
              {item.name}
            </h2>
            <p className="mt-3 text-[15px] font-medium text-[var(--muted)]">
              Base price: {formatCurrency(item.basePrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--muted)]"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 min-h-0 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-h-0 overflow-y-auto px-6 py-5">
            <div className="text-[14px] font-bold uppercase tracking-[0.18em] text-[#9d7b59]">
              Add-ons (Optional)
            </div>
            <p className="mt-2 text-[14px] text-[var(--muted)]">
              Tap an add-on to add or remove it.
            </p>

            {loading ? (
              <div className="mt-4 rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 py-4 text-[15px] text-[var(--muted)]">
                Loading add-ons…
              </div>
            ) : addOnGroups.length ? (
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-2">
                {addOnGroups.map((group) => (
                  <section key={group.groupName} className="rounded-[18px] border border-[var(--line)] bg-[#fffdf8] p-4">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedGroups((current) => {
                          const next = new Set(current);
                          if (next.has(group.groupName)) {
                            next.delete(group.groupName);
                          } else {
                            next.add(group.groupName);
                          }
                          return next;
                        })
                      }
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <div>
                        <div className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#9d7b59]">
                          {group.groupName}
                        </div>
                        <div className="mt-1 text-[12px] font-medium text-[var(--muted)]">
                          {group.items.length} item{group.items.length === 1 ? '' : 's'}
                          {selectedGroupCounts.get(group.groupName) ? ` · ${selectedGroupCounts.get(group.groupName)} selected` : ''}
                        </div>
                      </div>
                      <div className="text-[18px] text-[var(--muted)]">
                        {expandedGroups.has(group.groupName) ? '−' : '+'}
                      </div>
                    </button>

                    {expandedGroups.has(group.groupName) ? (
                      <div className="mt-3 grid gap-2">
                        {group.items.map((addOn) => {
                          const selected = selectedAddOnIds.has(addOn.id);
                          return (
                            <button
                              key={addOn.id}
                              type="button"
                              onClick={() => onToggleAddOn(addOn.id)}
                              className={`flex items-center gap-3 rounded-[14px] border px-3 py-3 text-left transition ${
                                selected
                                  ? 'border-[var(--accent)] bg-[#f7ece0]'
                                  : 'border-transparent bg-[#f1e7d4] hover:border-[#e2c99a]'
                              }`}
                            >
                              <span
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[12px] font-bold ${
                                  selected
                                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                                    : 'border-[#ccb895] text-transparent'
                                }`}
                              >
                                ✓
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[16px] font-semibold text-[var(--text-main)]">
                                  {addOn.name}
                                </span>
                              </span>
                              <span className="shrink-0 text-[15px] font-bold text-[var(--accent)]">
                                +{formatCurrency(addOn.price)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </section>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-[16px] border border-[var(--line)] bg-[#fffdf8] px-4 py-4 text-[15px] text-[var(--muted)]">
                No add-ons available for this item.
              </div>
            )}
          </div>

          <aside className="border-t border-[var(--line)] bg-[#fffdf8] px-6 py-5 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#9d7b59]">
                Summary
              </div>
              <div className="text-[14px] font-medium text-[var(--muted)]">
                {selectedAddOns.length} selected
              </div>
            </div>

            <div className="mt-4 rounded-[16px] border border-[var(--line)] bg-white p-4">
              <div className="text-[15px] font-semibold text-[var(--text-main)]">
                {item.name}
              </div>
              <div className="mt-1 text-[14px] text-[var(--muted)]">
                Base {formatCurrency(item.basePrice)}
              </div>
              <div className="mt-4 space-y-2">
                {selectedAddOns.length ? (
                  selectedAddOns.map((addOn) => (
                    <button
                      key={addOn.id}
                      type="button"
                      onClick={() => onToggleAddOn(addOn.id)}
                      className="flex w-full items-center justify-between gap-3 rounded-[12px] bg-[#f7ece0] px-3 py-2 text-left"
                    >
                      <span className="min-w-0 truncate text-[14px] font-medium text-[var(--text-main)]">
                        {addOn.name}
                      </span>
                      <span className="shrink-0 text-[14px] font-semibold text-[var(--accent)]">
                        +{formatCurrency(addOn.price)}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="rounded-[12px] border border-dashed border-[var(--line)] px-3 py-4 text-[14px] text-[var(--muted)]">
                    No add-ons selected.
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 rounded-[16px] border border-[var(--line)] bg-white p-4">
              <div className="flex items-center justify-between text-[16px]">
                <span className="font-medium text-[var(--muted)]">Item total</span>
                <span className="text-[24px] font-bold text-[var(--text-main)]">
                  {formatCurrency(total)}
                </span>
              </div>
              <button
                type="button"
                onClick={onAddToCart}
                className="mt-4 w-full rounded-[16px] bg-[var(--accent)] px-5 py-4 text-[16px] font-semibold text-white transition hover:brightness-95"
              >
                Add to Cart
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
