import { CashIcon, CardIcon, PlusIcon, MinusIcon, TrashIcon, ReceiptIcon } from './Icons';
import { formatCurrency } from '../utils/format';

export default function RightPanel({
  cartItems = [],
  total = 0,
  orderNote = '',
  paymentMethod = 'Cash',
  paymentTiming = 'Now',
  isSubmitting = false,
  onOrderNoteChange,
  onPaymentMethodChange,
  onPaymentTimingChange,
  onIncrement,
  onDecrement,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  const hasItems = cartItems.length > 0;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--line)] px-5 py-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-[32px] leading-none tracking-[-0.03em] text-[var(--text-main)]">
            Cart
          </h3>
          <button
            type="button"
            onClick={onClearCart}
            className="text-[15px] font-medium text-[#a57a49] hover:underline"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="flex-1 px-5 py-5">
        {hasItems ? (
          <div className="space-y-3">
            {cartItems.map((item) => (
              <div key={item.key} className="rounded-[18px] bg-[#efe6d2] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[18px] font-semibold text-[var(--text-main)]">{item.name}</div>
                    <div className="mt-1 text-[15px] text-[#ba7b2a]">
                      {item.addOnsLabel || 'No add-ons'}
                    </div>
                    <div className="mt-1 text-[15px] text-[var(--muted)]">
                      {formatCurrency(item.unitPrice)} each
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onDecrement(item.key)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[var(--text-main)]"
                    >
                      <MinusIcon className="h-4 w-4" />
                    </button>
                    <span className="min-w-6 text-center text-[18px] font-semibold text-[var(--text-main)]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrement(item.key)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-white"
                    >
                      <PlusIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[17px] font-semibold text-[var(--text-main)]">
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.key)}
                    className="inline-flex items-center gap-2 text-[#b5753d] hover:underline"
                  >
                    <TrashIcon className="h-4 w-4" />
                    Remove
                  </button>
                  <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex min-h-[260px] items-center justify-center rounded-[18px] bg-white text-center">
            <div>
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#efe6d2] text-[#8e6a43]">
                <ReceiptIcon className="h-6 w-6" />
              </div>
              <p className="mt-6 text-[18px] font-medium text-[#a37c59]">Tap items to add</p>
            </div>
          </div>
        )}

        <textarea
          value={orderNote}
          onChange={(event) => onOrderNoteChange?.(event.target.value)}
          placeholder="Order note..."
          className="mt-5 h-28 w-full rounded-[16px] border border-[var(--line)] bg-[#efe6d2] px-5 py-4 text-[16px] outline-none placeholder:text-[#8f7961]"
        />
      </div>

      <div className="border-t border-[var(--line)] px-5 py-5">
        <div className="flex items-center justify-between text-[18px]">
          <span className="font-medium text-[var(--muted)]">Total</span>
          <span className="text-[32px] font-bold text-[var(--text-main)]">
            {formatCurrency(total)}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onPaymentMethodChange?.('Cash')}
            className={`flex items-center justify-center gap-2 rounded-[14px] px-4 py-4 text-[18px] font-semibold transition ${
              paymentMethod === 'Cash'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[#efe4cf] text-[#9f7f5d]'
            }`}
          >
            <CashIcon className="h-5 w-5" />
            Cash
          </button>
          <button
            type="button"
            onClick={() => onPaymentMethodChange?.('Card')}
            className={`flex items-center justify-center gap-2 rounded-[14px] px-4 py-4 text-[18px] font-semibold transition ${
              paymentMethod === 'Card'
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[#efe4cf] text-[#9f7f5d]'
            }`}
          >
            <CardIcon className="h-5 w-5" />
            Card
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onPaymentTimingChange?.('Now')}
            className={`rounded-[14px] px-4 py-4 text-[18px] font-semibold transition ${
              paymentTiming === 'Now'
                ? 'bg-[var(--sidebar)] text-white'
                : 'bg-[#efe4cf] text-[#9f7f5d]'
            }`}
          >
            Pay Now
          </button>
          <button
            type="button"
            onClick={() => onPaymentTimingChange?.('Later')}
            className={`rounded-[14px] px-4 py-4 text-[18px] font-semibold transition ${
              paymentTiming === 'Later'
                ? 'bg-[var(--sidebar)] text-white'
                : 'bg-[#efe4cf] text-[#9f7f5d]'
            }`}
          >
            Pay Later
          </button>
        </div>

        <button
          type="button"
          disabled={!hasItems || isSubmitting}
          onClick={onCheckout}
          className="mt-3 w-full rounded-[14px] bg-[#d29042] px-4 py-4 text-[18px] font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-[#e6c6a1]"
        >
          {isSubmitting ? 'Submitting…' : `Checkout — ${formatCurrency(total)}`}
        </button>
      </div>
    </div>
  );
}
