import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const CART_STORAGE_KEY = 'kova_cart_items';
const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => readStoredCart());

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addToCart = useCallback((product, qty = 1) => {
    const safeQty = Math.max(1, Number(qty) || 1);
    const maxStock = Math.max(1, Number(product.stock) || 1);

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? {
                ...item,
                name: product.name,
                price: Number(product.price),
                stock: Number(product.stock),
                image_url: product.image_url || item.image_url,
                category_name: product.category_name || item.category_name,
                qty: Math.min(maxStock, item.qty + safeQty),
              }
            : item
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          stock: Number(product.stock),
          image_url: product.image_url || null,
          category_name: product.category_name || '',
          qty: Math.min(maxStock, safeQty),
        },
      ];
    });
  }, []);

  const updateQty = useCallback((productId, nextQty) => {
    const qtyNum = Number(nextQty);
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) {
      setItems((prev) => prev.filter((item) => item.id !== productId));
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== productId) return item;
        const maxStock = item.stock > 0 ? item.stock : 999;
        return { ...item, qty: Math.min(maxStock, Math.floor(qtyNum)) };
      })
    );
  }, []);

  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      itemCount,
      subtotal,
      addToCart,
      updateQty,
      removeFromCart,
      clearCart,
    }),
    [items, itemCount, subtotal, addToCart, updateQty, removeFromCart, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a CartProvider.');
  }
  return ctx;
}
