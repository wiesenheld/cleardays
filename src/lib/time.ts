import { MILESTONES, type Milestone } from '../data/milestones';
import { getLocale, t } from '../i18n';

export const SECOND_MS = 1_000;
export const MINUTE_MS = 60 * SECOND_MS;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

export interface DurationParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
}

export function parseTime(iso: string): number {
  const t = new Date(iso).getTime();
  return Number.isFinite(t) ? t : Date.now();
}

export function elapsedMs(startedAt: string, now: number): number {
  return Math.max(0, now - parseTime(startedAt));
}

export function splitDuration(totalMs: number): DurationParts {
  const safe = Math.max(0, totalMs);
  const totalSeconds = Math.floor(safe / SECOND_MS);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  return {
    days,
    hours: totalHours % 24,
    minutes: totalMinutes % 60,
    seconds: totalSeconds % 60,
    totalHours,
    totalMinutes,
    totalSeconds,
  };
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** Local calendar day key, e.g. 2026-12-29. */
export function dateKey(value: Date | number = new Date()): string {
  const d = value instanceof Date ? value : new Date(value);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export interface MilestoneStatus {
  elapsed: number;
  reached: Milestone[];
  last?: Milestone;
  next?: Milestone;
  nextAt?: number;
  remainingMs: number;
  /** Progress from the previous milestone to the next one, 0..1. */
  progress: number;
}

export function milestoneStatus(startedAtMs: number, now: number): MilestoneStatus {
  const elapsed = Math.max(0, now - startedAtMs);
  const reached: Milestone[] = [];
  let next: Milestone | undefined;
  for (const m of MILESTONES) {
    if (elapsed >= m.ms) reached.push(m);
    else {
      next = m;
      break;
    }
  }
  const last = reached[reached.length - 1];
  const prevMs = last?.ms ?? 0;
  const progress = next ? Math.min(1, Math.max(0, (elapsed - prevMs) / (next.ms - prevMs))) : 1;
  const remainingMs = next ? Math.max(0, next.ms - elapsed) : 0;
  const nextAt = next ? startedAtMs + next.ms : undefined;
  return { elapsed, reached, last, next, nextAt, remainingMs, progress };
}

/** Human-friendly time remaining until a milestone, e.g. "12d 4h" or "38m". */
export function formatTimeLeft(ms: number): string {
  if (ms <= 0) return t('time.now');
  const totalMinutes = Math.ceil(ms / MINUTE_MS);
  if (totalMinutes < 60) return t('time.minutesOnly', { minutes: Math.max(1, totalMinutes) });
  const totalHours = Math.floor(totalMinutes / 60);
  const remMinutes = totalMinutes % 60;
  if (totalHours < 24) {
    return remMinutes > 0
      ? t('time.hoursMinutes', { hours: totalHours, minutes: remMinutes })
      : t('time.hoursOnly', { hours: totalHours });
  }
  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  return remHours > 0
    ? t('time.daysHours', { days, hours: remHours })
    : t('time.daysOnly', { days });
}

export function greetingFor(now: number): string {
  const hour = new Date(now).getHours();
  if (hour < 5) return t('greeting.night');
  if (hour < 12) return t('greeting.morning');
  if (hour < 18) return t('greeting.afternoon');
  return t('greeting.evening');
}

export function todayLabel(now: number): string {
  return new Intl.DateTimeFormat(getLocale(), {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(now);
}

/** Value for an <input type="datetime-local"> in the device's local timezone. */
export function toLocalInput(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(
    d.getMinutes(),
  )}`;
}

export function fromLocalInput(value: string): number {
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : NaN;
}
