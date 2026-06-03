import { CurrencyCode } from '@magic2t/shared-types';

/**
 * Format a monetary amount with currency symbol.
 * Supports VND and USD.
 */
export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const locale = currency === CurrencyCode.VND ? 'vi-VN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === CurrencyCode.VND ? 0 : 2,
  }).format(amount);
}

/**
 * Generate a unique order number with prefix and timestamp.
 * Format: ORD-YYYYMMDD-XXXX
 */
export function generateOrderNumber(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `ORD-${date}-${random}`;
}

/**
 * Generate a batch number for production.
 * Format: BAT-YYYYMMDD-XXXX
 */
export function generateBatchNumber(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `BAT-${date}-${random}`;
}

/**
 * Calculate pagination offset from page and pageSize.
 */
export function calculateOffset(page: number, pageSize: number): number {
  return (Math.max(1, page) - 1) * pageSize;
}

/**
 * Calculate total pages from total items and page size.
 */
export function calculateTotalPages(totalItems: number, pageSize: number): number {
  return Math.ceil(totalItems / pageSize);
}

export { CurrencyCode };
