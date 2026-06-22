import brand from '@/brand.config.js';
import { formatPrice } from './formatPrice.js';

export function buildInquiryMessage(items = [], total = 0) {
  const lines = [
    `Hello ${brand.shopName}, I want to buy:`,
    '',
    ...items.map(({ product, quantity }) => {
      const name = product?.name || 'Product';
      const price = formatPrice(product?.price || 0);
      return `- ${quantity} x ${name} (${price})`;
    }),
    '',
    `Subtotal: ${formatPrice(total)}`,
  ];

  return lines.join('\n');
}

export function buildContactHref(items = [], total = 0) {
  const contact = brand.contactLink || '';
  if (!contact) return '';

  const message = buildInquiryMessage(items, total);
  const encoded = encodeURIComponent(message);

  if (contact.includes('wa.me') || contact.includes('api.whatsapp.com')) {
    const separator = contact.includes('?') ? '&' : '?';
    return `${contact}${separator}text=${encoded}`;
  }

  if (contact.startsWith('mailto:')) {
    const separator = contact.includes('?') ? '&' : '?';
    return `${contact}${separator}subject=${encodeURIComponent(`${brand.shopName} order inquiry`)}&body=${encoded}`;
  }

  if (contact.includes('t.me/') || contact.includes('telegram.me/')) {
    const separator = contact.includes('?') ? '&' : '?';
    return `${contact}${separator}text=${encoded}`;
  }

  return contact;
}
