import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../api';

export default function CartItem({ item, onUpdateQty, onRemove }) {
  const maxStock = item.stock > 0 ? item.stock : 999;
  const lineTotal = Number(item.price) * item.qty;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:gap-5">
      <Link
        to={`/products/${item.id}`}
        className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100 sm:h-28 sm:w-28"
      >
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className="h-full w-full object-cover transition hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
            No image
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          {item.category_name && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {item.category_name}
            </p>
          )}
          <Link
            to={`/products/${item.id}`}
            className="mt-0.5 block truncate text-base font-semibold text-zinc-900 hover:underline"
          >
            {item.name}
          </Link>
          <p className="mt-1 text-sm text-zinc-500">
            {formatCurrency(item.price)} each
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end sm:gap-6">
          {/* Qty stepper */}
          <div className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50">
            <button
              type="button"
              onClick={() => onUpdateQty(item.id, item.qty - 1)}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center text-zinc-600 transition hover:text-zinc-900"
            >
              <Minus className="h-3.5 w-3.5" strokeWidth={2.25} />
            </button>
            <span className="min-w-8 text-center text-sm font-semibold text-zinc-900">
              {item.qty}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQty(item.id, item.qty + 1)}
              disabled={item.qty >= maxStock}
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center text-zinc-600 transition hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
            </button>
          </div>

          <div className="min-w-[76px] text-right">
            <p className="text-sm font-bold text-zinc-900 sm:text-base">
              {formatCurrency(lineTotal)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.name} from cart`}
            className="rounded-lg p-2 text-zinc-400 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
