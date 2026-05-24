import { useState, useCallback, useMemo } from 'react';
import { CartContext } from './cart.context.js';

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);

  const addItem = useCallback((product) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.product._id !== id));
  }, []);

  const updateQty = useCallback((id, qty) => {
    setItems((prev) =>
      prev
        .map((i) => (i.product._id === id ? { ...i, quantity: qty } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const total = items.reduce((sum, i) => sum + (i.product.price || 0) * i.quantity, 0);

  const value = useMemo(
    () => ({ items, addItem, removeItem, updateQty, clearCart, total }),
    [items, addItem, removeItem, updateQty, clearCart, total]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
