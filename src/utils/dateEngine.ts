import { CountdownEvent } from '../types';

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function formatYMD(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function todayYMD(now: Date = new Date()): string {
  return formatYMD(now);
}

export function parseLocalDate(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

export function addDays(d: Date, days: number): Date {
  const next = new Date(d.getTime());
  next.setDate(next.getDate() + days);
  return next;
}

export function getEffectiveTargetDate(
  event: CountdownEvent,
  now: Date = new Date()
): Date {
  let target = parseLocalDate(event.targetDate);
  // No repeat = past dates naturally count up; repeating dates roll forward to next occurrence
  if (event.repeat === 'none') {
    return target;
  }

  const today = startOfDay(now);
  let guard = 0;
  while (startOfDay(target).getTime() < today.getTime() && guard < 500) {
    guard += 1;
    if (event.repeat === 'weekly') {
      target = addDays(target, 7);
    } else if (event.repeat === 'monthly') {
      target = new Date(
        target.getFullYear(),
        target.getMonth() + 1,
        target.getDate()
      );
    } else if (event.repeat === 'yearly') {
      target = new Date(
        target.getFullYear() + 1,
        target.getMonth(),
        target.getDate()
      );
    }
  }
  return target;
}

export function countWorkdays(from: Date, to: Date): number {
  const start = startOfDay(from);
  const end = startOfDay(to);
  if (start.getTime() === end.getTime()) return 0;
  const forward = end.getTime() > start.getTime();
  const a = forward ? start : end;
  const b = forward ? end : start;

  let count = 0;
  const cur = new Date(a.getTime());
  while (cur.getTime() < b.getTime()) {
    cur.setDate(cur.getDate() + 1);
    const day = cur.getDay();
    if (day !== 0 && day !== 6) {
      count += 1;
    }
  }
  return count;
}

export interface CountdownMetrics {
  absDays: number;
  signedDays: number;
  isToday: boolean;
  isPast: boolean;
  workdays: number;
  effectiveDateStr: string;
}

export function computeCountdown(
  event: CountdownEvent,
  now: Date = new Date()
): CountdownMetrics {
  const target = getEffectiveTargetDate(event, now);
  const today = startOfDay(now);
  const targetDay = startOfDay(target);

  const msPerDay = 24 * 60 * 60 * 1000;
  const signedDays = Math.round((targetDay.getTime() - today.getTime()) / msPerDay);

  return {
    absDays: Math.abs(signedDays),
    signedDays,
    isToday: signedDays === 0,
    isPast: signedDays < 0,
    workdays: countWorkdays(today, targetDay),
    effectiveDateStr: formatYMD(targetDay),
  };
}
