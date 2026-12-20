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

export interface FormattedDisplayValue {
  value: string;
  unitLabel: string; // Empty string for combined strings like "1年1個月"
  isCombined: boolean;
  unit: DisplayUnit;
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
  }
): FormattedDisplayValue {
  const unit: DisplayUnit = displayUnit ?? 'days';
  const DAYS_PER_MONTH = 30.4375;

  if (unit === 'months') {
    const totalMonths = Math.round(absDays / DAYS_PER_MONTH);
    if (absDays > 0 && totalMonths === 0) {
      const approx = (absDays / DAYS_PER_MONTH).toFixed(1);
      return {
        value: approx,
        unitLabel: labels.monthsUnit,
        isCombined: false,
        unit: 'months',
      };
    }
    return {
      value: String(totalMonths),
      unitLabel: totalMonths === 1 ? labels.monthUnit : labels.monthsUnit,
      isCombined: false,
      unit: 'months',
    };
  }

  if (unit === 'yearsMonths') {
    const totalMonths = Math.round(absDays / DAYS_PER_MONTH);
    const years = Math.floor(totalMonths / 12);
    const remMonths = totalMonths % 12;

    if (lang === 'en') {
      if (years > 0 && remMonths > 0) {
        return {
          value: `${years}y ${remMonths}m`,
          unitLabel: '',
          isCombined: true,
          unit: 'yearsMonths',
        };
      }
      if (years > 0) {
        return {
          value: `${years}y`,
          unitLabel: '',
          isCombined: true,
          unit: 'yearsMonths',
        };
      }
      if (totalMonths > 0) {
        return {
          value: `${totalMonths}m`,
          unitLabel: '',
          isCombined: true,
          unit: 'yearsMonths',
        };
      }
      return {
        value: absDays === 0 ? '0d' : '<1m',
        unitLabel: '',
        isCombined: true,
        unit: 'yearsMonths',
      };
    }

    if (years > 0 && remMonths > 0) {
      return {
        value: `${years}${labels.yearUnit}${remMonths}${labels.monthUnit}`,
        unitLabel: '',
        isCombined: true,
        unit: 'yearsMonths',
      };
    }
    if (years > 0) {
      return {
        value: `${years}${labels.yearUnit}`,
        unitLabel: '',
        isCombined: true,
        unit: 'yearsMonths',
      };
    }
    if (totalMonths > 0) {
      return {
        value: `${totalMonths}${labels.monthUnit}`,
        unitLabel: '',
        isCombined: true,
        unit: 'yearsMonths',
      };
    }
    return {
      value: absDays === 0 ? `0${labels.dayUnit}` : `<1${labels.monthUnit}`,
      unitLabel: '',
      isCombined: true,
      unit: 'yearsMonths',
    };
  }

  return {
    value: String(absDays),
    unitLabel: absDays === 1 ? labels.dayUnit : labels.daysUnit,
    isCombined: false,
    unit: 'days',
  };
}
