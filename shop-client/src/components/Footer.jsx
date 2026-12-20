import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-display text-lg font-extrabold tracking-tight text-zinc-900"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-xs font-bold text-white">
                K
              </span>
              Kova
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-500">
              Thoughtfully selected electronics, apparel, home essentials, and everyday carry goods designed to last.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900">
              Shop
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-500">
              <li>
                <Link to="/products" className="transition hover:text-zinc-900">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=Electronics" className="transition hover:text-zinc-900">
                  Electronics
                </Link>
              </li>
              <li>
                <Link to="/products?category=Apparel" className="transition hover:text-zinc-900">
                  Apparel
                </Link>
              </li>
              <li>
                <Link to="/products?category=Home%20%26%20Living" className="transition hover:text-zinc-900">
                  Home &amp; Living
                </Link>
              </li>
              <li>
                <Link to="/products?category=Accessories" className="transition hover:text-zinc-900">
                  Accessories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-900">
              Account
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-zinc-500">
              <li>
                <Link to="/cart" className="transition hover:text-zinc-900">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="transition hover:text-zinc-900">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-zinc-900">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-zinc-900">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-zinc-100 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Kova Shop. Built with React, Tailwind CSS, PHP &amp; MySQL.</p>
          <p>Free shipping on orders over $75</p>
        </div>
      </div>
    </footer>
  );
}
