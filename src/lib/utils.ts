import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import Decimal from 'decimal.js';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency = 'so‘m') {
  return `${new Intl.NumberFormat('uz-UZ').format(amount)} ${currency}`;
}

export function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function calculateDiscount(subtotal: number, type: string, value: number) {
  if (type === 'free-shipping') return { discount: 0, freeShipping: true };
  const d = new Decimal(subtotal);
  const v = new Decimal(value);
  if (type === 'percentage') {
    return { discount: Math.min(d.mul(v.div(100)).toNumber(), subtotal), freeShipping: false };
  }
  return { discount: Math.min(v.toNumber(), subtotal), freeShipping: false };
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

export function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(2);
  const m = (now.getMonth() + 1).toString().padStart(2, '0');
  const r = Math.floor(Math.random() * 9000 + 1000);
  return `#${y}${m}-${r}`;
}

export function validatePromoCode(promo: any, subtotal: number): { valid: boolean; error?: string } {
  const now = Date.now();
  if (!promo.active) return { valid: false, error: 'Promo code inactive' };
  if (promo.startDate && now < promo.startDate) return { valid: false, error: 'Promo code not active yet' };
  if (promo.endDate && now > promo.endDate) return { valid: false, error: 'Promo code expired' };
  if (promo.maxUses && promo.uses >= promo.maxUses) return { valid: false, error: 'Usage limit reached' };
  if (promo.minOrder && subtotal < promo.minOrder) {
    return { valid: false, error: `Minimum ${formatPrice(promo.minOrder)} required` };
  }
  return { valid: true };
}
