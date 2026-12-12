import { format, parseISO, isValid } from 'date-fns';

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(value, { compact = false, decimals = 2 } = {}) {
  const num = Number(value) || 0;
  if (compact && Math.abs(num) >= 1000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatNumber(value, { compact = false } = {}) {
  const num = Number(value) || 0;
  if (compact && Math.abs(num) >= 1000) {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(num);
  }
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatPercent(value, { decimals = 1, showSign = false } = {}) {
  const num = Number(value) || 0;
  const sign = showSign && num > 0 ? '+' : '';
  return `${sign}${num.toFixed(decimals)}%`;
}

export function formatDate(dateInput, pattern = 'MMM d, yyyy') {
  if (!dateInput) return '—';
  const parsed = typeof dateInput === 'string' ? parseISO(dateInput) : new Date(dateInput);
  if (!isValid(parsed)) return '—';
  return format(parsed, pattern);
}

export function formatDateTime(dateInput) {
  return formatDate(dateInput, 'MMM d, yyyy · h:mm a');
}
