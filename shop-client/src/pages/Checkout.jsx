import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { apiRequest, formatCurrency } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ErrorBanner from '../components/ErrorBanner';

export default function Checkout() {
  const { user } = useAuth();
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-zinc-900">
          Nothing to check out
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          Add products to your cart before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const validate = () => {
    const errs = {};
    if (name.trim().length < 2) {
      errs.name = 'Please enter the recipient name.';
    }
    if (phone.trim().length < 7) {
      errs.phone = 'Please enter a valid phone number.';
    }
    if (address.trim().length < 8) {
      errs.address = 'Please enter your complete street address, city, and postal code.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        items: items.map((item) => ({
          product_id: item.id,
          qty: item.qty,
        })),
      };
      const data = await apiRequest('/orders/create.php', {
        method: 'POST',
        body: payload,
      });
      clearCart();
      navigate(`/order-confirmation/${data.order.id}`, {
        replace: true,
        state: { order: data.order },
      });
    } catch (err) {
      setApiError(err.message || 'Could not place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </Link>

      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-zinc-900">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-zinc-500">
        Enter your delivery details to complete your order.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3 lg:items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-7 lg:col-span-2"
        >
          <h2 className="font-display text-lg font-bold text-zinc-900">
            Delivery Information
          </h2>

          <ErrorBanner message={apiError} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="checkout-name" className="block text-xs font-semibold text-zinc-700">
                Full name
              </label>
              <input
                id="checkout-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="block text-xs font-semibold text-zinc-700">
                Phone number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555 234 5678"
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
              />
              {fieldErrors.phone && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="checkout-address" className="block text-xs font-semibold text-zinc-700">
              Shipping address
            </label>
            <textarea
              id="checkout-address"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="123 Market Street, Apt 4B, City, State, ZIP"
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            />
            {fieldErrors.address && (
              <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.address}</p>
            )}
          </div>

          <div className="rounded-xl bg-stone-50 px-4 py-3 text-xs text-zinc-600">
            Payment method: <span className="font-semibold text-zinc-900">Cash on Delivery</span> (no card required). Prices and stock are verified on the server before your order is saved.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-zinc-900 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" strokeWidth={2} />
            )}
            {submitting ? 'Placing order...' : `Place Order — ${formatCurrency(subtotal)}`}
          </button>
        </form>

        {/* Order items summary */}
        <aside className="rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-zinc-900">
            Items ({items.reduce((s, i) => s + i.qty, 0)})
          </h2>
          <ul className="mt-4 divide-y divide-zinc-100">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">{item.name}</p>
                  <p className="text-xs text-zinc-500">
                    Qty {item.qty} &times; {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-zinc-900">
                  {formatCurrency(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-zinc-200 pt-4">
            <div className="flex justify-between text-sm text-zinc-600">
              <span>Shipping</span>
              <span className="font-medium text-emerald-700">Free</span>
            </div>
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-base font-semibold text-zinc-900">Total</span>
              <span className="font-display text-xl font-extrabold text-zinc-900">
                {formatCurrency(subtotal)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
