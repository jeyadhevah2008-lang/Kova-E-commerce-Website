import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartItem from '../components/CartItem';

export default function Cart() {
  const { items, itemCount, subtotal, updateQty, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
          <ShoppingBag className="h-7 w-7" strokeWidth={1.5} />
        </div>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-zinc-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Browse our collection and add your favorite essentials to get started.
        </p>
        <Link
          to="/products"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Browse Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} saved in your cart
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-semibold text-zinc-500 underline-offset-4 hover:text-rose-600 hover:underline"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQty={updateQty}
              onRemove={removeFromCart}
            />
          ))}
        </div>

        <aside className="rounded-2xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            Order Summary
          </h2>

          <div className="mt-5 space-y-3 border-b border-zinc-100 pb-5 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal ({itemCount} items)</span>
              <span className="font-medium text-zinc-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Shipping</span>
              <span className="font-medium text-emerald-700">Free</span>
            </div>
          </div>

          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-base font-semibold text-zinc-900">Total</span>
            <span className="font-display text-2xl font-extrabold text-zinc-900">
              {formatCurrency(subtotal)}
            </span>
          </div>

          <Link
            to="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            to="/products"
            className="mt-3 block text-center text-xs font-semibold text-zinc-500 transition hover:text-zinc-900"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
