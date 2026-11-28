import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "tienda.cart";
const CartContext = createContext(null);

function readCart() {
  try {
    const lines = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return Array.isArray(lines) ? lines.filter((l) => l?.product?.id && l.quantity > 0) : [];
  } catch {
    return [];
  }
}

// The cart is ONE shared state at the root of the app (above the router): the catalog, the detail, the cart page
// and the header read and change the same lines. Every change is saved in the browser, so it survives a reload.
export function CartProvider({ children }) {
  const [lines, setLines] = useState(readCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // storage blocked: the cart still works in this tab
    }
  }, [lines]);

  const add = useCallback((product, quantity = 1) => {
    setLines((current) => {
      const max = product.stock ?? Infinity;
      const existing = current.find((l) => l.product.id === product.id);
      if (existing) {
        return current.map((l) => (l.product.id === product.id ? { ...l, quantity: Math.min(l.quantity + quantity, max) } : l));
      }
      const { id, name, price, image, stock } = product;
      return [...current, { product: { id, name, price, image, stock }, quantity: Math.min(quantity, max) }];
    });
  }, []);

  const setQuantity = useCallback((productId, quantity) => {
    setLines((current) =>
      current.map((l) =>
        l.product.id === productId ? { ...l, quantity: Math.max(1, Math.min(quantity, l.product.stock ?? quantity)) } : l
      )
    );
  }, []);

  const remove = useCallback((productId) => setLines((current) => current.filter((l) => l.product.id !== productId)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const count = lines.reduce((sum, l) => sum + l.quantity, 0);
    // Provisional: computed with the prices seen in the catalog. The server computes the real total.
    const provisionalTotal = lines.reduce((sum, l) => sum + Number(l.product.price) * l.quantity, 0);
    return { lines, count, provisionalTotal, add, setQuantity, remove, clear };
  }, [lines, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
