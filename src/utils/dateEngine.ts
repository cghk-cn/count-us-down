import { CountdownEvent, DisplayUnit, LanguageCode } from '../types';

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

export function nextDisplayUnit(current?: DisplayUnit): DisplayUnit {
  if (current === 'months') return 'yearsMonths';
  if (current === 'yearsMonths') return 'days';
  return 'months';
}

export interface CountdownPart {
  value: string;
  unitLabel: string;
  kind: 'year' | 'month' | 'day';
}

export interface FormattedDisplayValue {
  parts: CountdownPart[];
  unit: DisplayUnit;
}

function computeCalendarDiff(a: Date, b: Date): {
  years: number;
  months: number;
  days: number;
  totalMonths: number;
} {
  const start = a.getTime() <= b.getTime() ? startOfDay(a) : startOfDay(b);
  const end = a.getTime() <= b.getTime() ? startOfDay(b) : startOfDay(a);

  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthEnd = new Date(end.getFullYear(), end.getMonth(), 0);
    days += prevMonthEnd.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    totalMonths: Math.max(0, years * 12 + months),
  };
}

export function formatCountdownDisplay(
  absDays: number,
  displayUnit: DisplayUnit | undefined,
  lang: LanguageCode,
  labels: {
    dayUnit: string;
    daysUnit: string;
    monthUnit: string;
    monthsUnit: string;
    yearUnit: string;
    yearsUnit: string;
  },
  effectiveDateStr?: string,
  now: Date = new Date()
): FormattedDisplayValue {
  const unit: DisplayUnit = displayUnit ?? 'days';
  const DAYS_PER_MONTH = 30.4375;

  if (unit === 'months') {
    if (effectiveDateStr) {
      const target = parseLocalDate(effectiveDateStr);
      const diff = computeCalendarDiff(now, target);
      if (diff.totalMonths === 0) {
        return {
          parts: [
            {
              value: String(diff.days),
              unitLabel: diff.days === 1 ? labels.dayUnit : labels.daysUnit,
              kind: 'day',
            },
          ],
          unit: 'months',
        };
      }
      return {
        parts: [
          {
            value: String(diff.totalMonths),
            unitLabel: diff.totalMonths === 1 ? labels.monthUnit : labels.monthsUnit,
            kind: 'month',
          },
        ],
        unit: 'months',
      };
    }

    const totalMonths = Math.round(absDays / DAYS_PER_MONTH);
    return {
      parts: [
        {
          value: String(totalMonths),
          unitLabel: totalMonths === 1 ? labels.monthUnit : labels.monthsUnit,
          kind: 'month',
        },
      ],
      unit: 'months',
    };
  }

  if (unit === 'yearsMonths') {
    const diff = effectiveDateStr
      ? computeCalendarDiff(now, parseLocalDate(effectiveDateStr))
      : (() => {
          const totalM = Math.floor(absDays / DAYS_PER_MONTH);
          const remD = Math.max(0, Math.round(absDays - totalM * DAYS_PER_MONTH));
          return {
            years: Math.floor(totalM / 12),
            months: totalM % 12,
            days: remD,
            totalMonths: totalM,
          };
        })();

    const parts: CountdownPart[] = [];
    if (diff.years > 0) {
      parts.push({
        value: String(diff.years),
        unitLabel:
          lang === 'en'
            ? 'y'
            : diff.years === 1
            ? labels.yearUnit
            : labels.yearsUnit,
        kind: 'year',
      });
    }
    if (diff.months > 0) {
      parts.push({
        value: String(diff.months),
        unitLabel:
          lang === 'en'
            ? 'm'
            : diff.months === 1
            ? labels.monthUnit
            : labels.monthsUnit,
        kind: 'month',
      });
    }
    if (diff.days > 0 || parts.length === 0) {
      parts.push({
        value: String(diff.days),
        unitLabel:
          lang === 'en'
            ? 'd'
            : diff.days === 1
            ? labels.dayUnit
            : labels.daysUnit,
        kind: 'day',
      });
    }

    return { parts, unit: 'yearsMonths' };
  }

  return {
    parts: [
      {
        value: String(absDays),
        unitLabel: absDays === 1 ? labels.dayUnit : labels.daysUnit,
        kind: 'day',
      },
    ],
    unit: 'days',
  };
}
