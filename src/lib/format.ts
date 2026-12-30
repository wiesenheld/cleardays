import { DAY_MS, parseTime, splitDuration } from './time';
import { getLocale, t, tn, type TranslationKey } from '../i18n';

export const CURRENCIES: { code: string; labelKey: TranslationKey }[] = [
  { code: 'USD', labelKey: 'currency.USD' },
  { code: 'EUR', labelKey: 'currency.EUR' },
  { code: 'GBP', labelKey: 'currency.GBP' },
  { code: 'CAD', labelKey: 'currency.CAD' },
  { code: 'AUD', labelKey: 'currency.AUD' },
  { code: 'INR', labelKey: 'currency.INR' },
  { code: 'BRL', labelKey: 'currency.BRL' },
  { code: 'JPY', labelKey: 'currency.JPY' },
];

export function formatMoney(amount: number, currency: string, options?: { decimals?: boolean }): string {
  try {
    return new Intl.NumberFormat(getLocale(), {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: options?.decimals ? 2 : 0,
    }).format(amount);
  } catch {
    return `$${Math.round(amount).toLocaleString(getLocale())}`;
  }
}

export function formatDate(
  value: string | number | Date,
  style: 'short' | 'medium' | 'long' | 'monthDay' = 'medium',
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  const locale = getLocale();
  switch (style) {
    case 'short':
      return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(date);
    case 'long':
      return new Intl.DateTimeFormat(locale, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(date);
    case 'monthDay':
      return new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric' }).format(date);
    case 'medium':
    default:
      return new Intl.DateTimeFormat(locale, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date);
  }
}

export function formatDateTime(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat(getLocale(), {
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
  const locale = getLocale();
  const day = new Intl.DateTimeFormat(locale, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
  const time = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  return t('format.dateTimeAt', { date: day, time });
}

/** "1 year, 24 days" — a warm human summary for long durations. */
export function formatFriendlyDuration(ms: number): string {
  const p = splitDuration(ms);
  if (p.days >= 365) {
    const years = Math.floor(p.days / 365);
    const days = p.days % 365;
    const yearPart = `${years} ${tn('unit.yearOne', 'unit.yearOther', years)}`;
    return days > 0 ? `${yearPart}, ${days} ${tn('unit.dayOne', 'unit.dayOther', days)}` : yearPart;
  }
  if (p.days >= 1) {
    const dayPart = `${p.days} ${tn('unit.dayOne', 'unit.dayOther', p.days)}`;
    return p.hours > 0 ? `${dayPart}, ${p.hours} ${tn('unit.hourOne', 'unit.hourOther', p.hours)}` : dayPart;
  }
  if (p.hours >= 1) {
    const hourPart = `${p.hours} ${tn('unit.hourOne', 'unit.hourOther', p.hours)}`;
    return p.minutes > 0
      ? `${hourPart}, ${p.minutes} ${tn('unit.minuteOne', 'unit.minuteOther', p.minutes)}`
      : hourPart;
  }
  if (p.minutes >= 1) return `${p.minutes} ${tn('unit.minuteOne', 'unit.minuteOther', p.minutes)}`;
  return `${p.seconds} ${tn('unit.secondOne', 'unit.secondOther', p.seconds)}`;
}

/** Compact span for stat tiles: "112d 9h", "6h 12m", "14m". */
export function formatShortSpan(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return t('time.daysHours', { days, hours });
  if (hours > 0) return t('time.hoursMinutes', { hours, minutes });
  return t('time.minutesOnly', { minutes });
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
