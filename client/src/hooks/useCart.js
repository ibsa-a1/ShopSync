import { useContext, useMemo } from 'react';
import { CartContext } from '@/context/cart.context.js';

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }

  const count = useMemo(
    () => context.items.reduce((sum, item) => sum + item.quantity, 0),
    [context.items]
  );

  return { ...context, count };
}
