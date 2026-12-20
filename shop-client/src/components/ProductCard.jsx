import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';
import { formatCurrency } from '../api';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const outOfStock = Number(product.stock) <= 0;
  const lowStock = !outOfStock && Number(product.stock) <= 5;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white transition hover:border-zinc-300 hover:shadow-md"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-zinc-100">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-zinc-400">
            No image
          </div>
        )}

        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-zinc-900/90 px-2.5 py-1 text-[11px] font-semibold text-white">
            Sold Out
          </span>
        )}
        {lowStock && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-white">
            Only {product.stock} left
          </span>
        )}

        {!outOfStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            className={`absolute bottom-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full shadow-md transition ${
              added
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-zinc-900 hover:bg-zinc-900 hover:text-white'
            }`}
          >
            {added ? (
              <Check className="h-4 w-4" strokeWidth={2.5} />
            ) : (
              <Plus className="h-4 w-4" strokeWidth={2.25} />
            )}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          {product.category_name}
        </p>
        <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 group-hover:text-zinc-700 sm:text-[15px]">
          {product.name}
        </h3>
        <div className="mt-auto flex items-center justify-between pt-3">
          <p className="text-base font-bold text-zinc-900">
            {formatCurrency(product.price)}
          </p>
          <span className="text-xs font-medium text-zinc-400">
            {outOfStock ? 'Unavailable' : `${product.stock} in stock`}
          </span>
        </div>
      </div>
    </Link>
  );
}
