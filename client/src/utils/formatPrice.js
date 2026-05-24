import brand from '@/brand.config.js';

export function formatPrice(amount) {
  if (amount == null) return `${brand.currencySymbol}0.00`;
  const num = typeof amount === 'number' ? amount : Number(amount);
  if (Number.isNaN(num)) return `${brand.currencySymbol}0.00`;
  return `${brand.currencySymbol}${num.toFixed(2)}`;
}
