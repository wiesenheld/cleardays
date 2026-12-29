import { addDays, dateKey } from './time';

/**
 * Consecutive pledged days ending today (if today is pledged) or yesterday.
 * A fresh day before pledging doesn't break the visible streak.
 */
export function pledgeStreak(pledges: Record<string, string>, now: number): number {
  let cursor = new Date(now);
  cursor.setHours(12, 0, 0, 0);
  if (!pledges[dateKey(cursor)]) cursor = addDays(cursor, -1);
  let streak = 0;
  while (pledges[dateKey(cursor)] && streak < 3660) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
