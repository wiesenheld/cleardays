import { DAY_MS, parseTime, splitDuration } from './time';

export const CURRENCIES: { code: string; label: string }[] = [
  { code: 'USD', label: 'US dollar ($)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'GBP', label: 'British pound (£)' },
  { code: 'CAD', label: 'Canadian dollar (C$)' },
  { code: 'AUD', label: 'Australian dollar (A$)' },
  { code: 'INR', label: 'Indian rupee (₹)' },
  { code: 'BRL', label: 'Brazilian real (R$)' },
  { code: 'JPY', label: 'Japanese yen (¥)' },
];

export function formatMoney(amount: number, currency: string, options?: { decimals?: boolean }): string {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: options?.decimals ? 2 : 0,
    }).format(amount);
  } catch {
    return `$${Math.round(amount).toLocaleString()}`;
  }
}

export function formatDate(
  value: string | number | Date,
  style: 'short' | 'medium' | 'long' | 'monthDay' = 'medium',
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  switch (style) {
    case 'short':
      return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
    case 'long':
      return new Intl.DateTimeFormat(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(date);
    case 'monthDay':
      return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(date);
    case 'medium':
    default:
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date);
  }
}

export function formatDateTime(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/** "May 3, 2026 at 8:15 PM" */
export function formatStarted(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  const day = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
  const time = new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  return `${day} at ${time}`;
}

/** "1 year, 24 days" — a warm human summary for long durations. */
export function formatFriendlyDuration(ms: number): string {
  const p = splitDuration(ms);
  if (p.days >= 365) {
    const years = Math.floor(p.days / 365);
    const days = p.days % 365;
    return days > 0 ? `${years} ${plural(years, 'year')}, ${days} ${plural(days, 'day')}` : `${years} ${plural(years, 'year')}`;
  }
  if (p.days >= 1) {
    return p.hours > 0
      ? `${p.days} ${plural(p.days, 'day')}, ${p.hours} ${plural(p.hours, 'hour')}`
      : `${p.days} ${plural(p.days, 'day')}`;
  }
  if (p.hours >= 1) {
    return p.minutes > 0
      ? `${p.hours} ${plural(p.hours, 'hour')}, ${p.minutes} ${plural(p.minutes, 'minute')}`
      : `${p.hours} ${plural(p.hours, 'hour')}`;
  }
  if (p.minutes >= 1) return `${p.minutes} ${plural(p.minutes, 'minute')}`;
  return `${p.seconds} ${plural(p.seconds, 'second')}`;
}

export function plural(n: number, singular: string, pluralForm?: string): string {
  return n === 1 ? singular : (pluralForm ?? `${singular}s`);
}

/** Compact span for stat tiles: "112d 9h", "6h 12m", "14m". */
export function formatShortSpan(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function savedAmount(counter: { startedAt: string; dailySpend?: number }, now: number): number {
  if (!counter.dailySpend || counter.dailySpend <= 0) return 0;
  const started = parseTime(counter.startedAt);
  const days = Math.max(0, now - started) / DAY_MS;
  return days * counter.dailySpend;
}

export function savedSoFar(counter: { startedAt: string; dailySpend?: number }, now: number): number {
  return savedAmount(counter, now);
}
