import { AvailabilityTag } from './Tags';
import { CoffeeMarkIcon, CakeIcon, FoodIcon, JuiceIcon, TeaIcon } from './Icons';
import { formatCurrency } from '../utils/format';

const categoryIcons = {
  Coffee: CoffeeMarkIcon,
  Tea: TeaIcon,
  Juice: JuiceIcon,
  Cake: CakeIcon,
  Food: FoodIcon,
};

export default function MenuGrid({ items = [], onSelect, selectedIds = new Set(), selectable = true }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const Icon = categoryIcons[item.category] ?? CoffeeMarkIcon;
        const isSelected = selectedIds.has(item.id);

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => selectable && item.available !== false && onSelect?.(item)}
            disabled={item.available === false}
            className={`group flex min-h-[196px] flex-col rounded-[18px] border bg-white p-5 text-left shadow-[0_1px_0_rgba(0,0,0,0.03),0_8px_22px_rgba(60,30,12,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(60,30,12,0.08)] ${
              item.available === false
                ? 'cursor-not-allowed opacity-50 hover:translate-y-0 hover:shadow-[0_1px_0_rgba(0,0,0,0.03),0_8px_22px_rgba(60,30,12,0.05)]'
                : isSelected
                  ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]'
                  : 'border-[var(--line)]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--muted)]">
                <Icon className="h-4 w-4" />
                <span>{item.category}</span>
              </div>
            </div>

            <div className="mt-4">
              <h3 className="text-[22px] font-semibold leading-tight text-[var(--text-main)]">
                {item.name}
              </h3>
              <p className="mt-2 text-[15px] leading-6 text-[var(--muted)]">
                {item.description}
              </p>
            </div>

            <div className="mt-auto flex items-end justify-between pt-5">
              <div className="text-[22px] font-semibold text-[var(--accent)]">
                {formatCurrency(item.basePrice)}
              </div>
              {item.available === false ? <AvailabilityTag tone="danger">Unavailable</AvailabilityTag> : null}
            </div>
          </button>
        );
      })}
    </div>
  );
}
