import { formatCurrency, formatDateTime } from '../utils/format';

function ReceiptRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 text-[14px]">
      <span className="text-[var(--muted)]">{label}</span>
      <span className="text-right font-semibold text-[var(--text-main)]">{value}</span>
    </div>
  );
}

export default function ReceiptPreview({ order, companyProfile }) {
  if (!order) return null;

  const companyName = companyProfile?.companyName || 'Maison Café';
  const companyAddress = companyProfile?.address || 'Company address not set';
  const companyPhone = companyProfile?.phone || 'Company phone not set';
  const abn = order.paymentDetails?.abn || companyProfile?.abn || 'Not provided';
  const gstRate = order.paymentDetails?.gstRate ?? 0;
  const gstAmount = order.paymentDetails?.gstAmount ?? 0;
  const paymentStatus = order.status ?? 'Pending';

  return (
    <div className="printable-receipt rounded-[18px] border border-[var(--line)] bg-white p-5">
      <div className="text-center">
        <div className="text-[22px] font-semibold text-[var(--text-main)]">{companyName}</div>
        <div className="mt-1 text-[13px] text-[var(--muted)]">{companyAddress}</div>
        <div className="text-[13px] text-[var(--muted)]">{companyPhone}</div>
        <div className="mt-2 text-[13px] text-[var(--muted)]">ABN: {abn}</div>
        <div className="mt-2 text-[13px] text-[var(--muted)]">Receipt #{order.id}</div>
        <div className="mt-2 inline-flex rounded-full bg-[#f4ead8] px-3 py-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#9d7b59]">
          {paymentStatus}
        </div>
      </div>

      <div className="mt-5 space-y-2 border-t border-dashed border-[var(--line)] pt-4">
        <ReceiptRow label="Cashier" value={order.cashierName} />
        <ReceiptRow label="Payment" value={order.paymentMethod} />
        <ReceiptRow label="Status" value={order.status} />
        <ReceiptRow label="Created" value={formatDateTime(order.createdAt)} />
      </div>

      <div className="mt-5 border-t border-dashed border-[var(--line)] pt-4">
        <div className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#9d7b59]">
          Items
        </div>
        <div className="mt-3 space-y-4">
          {order.items.map((item) => (
            <div key={`${item.menuItemId}-${item.name}`} className="space-y-1">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-semibold text-[var(--text-main)]">
                    {item.name} × {item.quantity}
                  </div>
                  <div className="text-[13px] text-[var(--muted)]">
                    Base price: {formatCurrency(item.basePrice)}
                  </div>
                  {item.selectedAddOns?.length ? (
                    <div className="text-[13px] text-[#a17344]">
                      Add-ons: {item.selectedAddOns.map((addOn) => `${addOn.name} ${formatCurrency(addOn.price)}`).join(' · ')}
                    </div>
                  ) : null}
                </div>
                <div className="font-semibold text-[var(--text-main)]">
                  {formatCurrency(item.subtotal)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-2 border-t border-dashed border-[var(--line)] pt-4">
        <ReceiptRow label="GST rate" value={`${(gstRate * 100).toFixed(0)}%`} />
        <ReceiptRow label="GST amount" value={formatCurrency(gstAmount)} />
        <ReceiptRow label="Items" value={String(order.items?.length ?? 0)} />
        <div className="flex items-start justify-between gap-3 border-t border-[var(--line)] pt-3 text-[16px]">
          <span className="font-semibold text-[var(--text-main)]">Total</span>
          <span className="text-[18px] font-bold text-[var(--text-main)]">
            {formatCurrency(order.total)}
          </span>
        </div>
        <div className="pt-2 text-center text-[13px] text-[var(--muted)]">
          Thanks for visiting Maison Café
        </div>
      </div>
    </div>
  );
}
