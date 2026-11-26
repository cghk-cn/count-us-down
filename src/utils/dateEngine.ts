import { CountdownEvent, DisplayUnit } from '../types';

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function formatYMD(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function todayYMD(now: Date = new Date()): string {
  return formatYMD(now);
}

export function parseLocalDate(ymd: string, timeHHmm?: string): Date {
  const [y, m, d] = ymd.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return new Date();
  if (timeHHmm && /^\d{1,2}:\d{2}$/.test(timeHHmm)) {
    const [hh, mm] = timeHHmm.split(':').map((n) => parseInt(n, 10));
    return new Date(y, m - 1, d, hh, mm, 0, 0);
  }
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
  let target = parseLocalDate(event.targetDate, event.targetTime);
  if (event.mode === 'countup' || event.repeat === 'none') {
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
        target.getDate(),
        target.getHours(),
        target.getMinutes()
      );
    } else if (event.repeat === 'yearly') {
      target = new Date(
        target.getFullYear() + 1,
        target.getMonth(),
        target.getDate(),
        target.getHours(),
        target.getMinutes()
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
  signedDays: number; // positive = future, negative = past
  isToday: boolean;
  isPast: boolean;
  workdays: number;
  weeks: number;
  remDaysAfterWeeks: number;
  months: number;
  remDaysAfterMonths: number;
  hours: number;
  minutes: number;
  seconds: number;
  progressPercent: number | null;
  effectiveDateStr: string;
  primaryValue: string;
  primaryUnit: string;
  statusLabel: string;
}

export function computeCountdownMetrics(
  event: CountdownEvent,
  now: Date = new Date(),
  unitOverride?: DisplayUnit
): CountdownMetrics {
  const target = getEffectiveTargetDate(event, now);
  const today = startOfDay(now);
  const targetDay = startOfDay(target);

  const msPerDay = 24 * 60 * 60 * 1000;
  const signedDays = Math.round((targetDay.getTime() - today.getTime()) / msPerDay);
  const absDays = Math.abs(signedDays);
  const isToday = signedDays === 0;
  const isPast = signedDays < 0;

  const workdays = countWorkdays(today, targetDay);
  const weeks = Math.floor(absDays / 7);
  const remDaysAfterWeeks = absDays % 7;
  const months = Math.floor(absDays / 30);
  const remDaysAfterMonths = absDays % 30;

  // Live HMS difference
  const targetExact = event.targetTime
    ? target
    : new Date(
        targetDay.getFullYear(),
        targetDay.getMonth(),
        targetDay.getDate(),
        isPast ? 0 : 23,
        isPast ? 0 : 59,
        isPast ? 0 : 59
      );
  const diffSec = Math.max(
    0,
    Math.floor(Math.abs(targetExact.getTime() - now.getTime()) / 1000)
  );
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  // Progress bar if startDate is set
  let progressPercent: number | null = null;
  if (event.startDate && event.mode === 'countdown') {
    const start = startOfDay(parseLocalDate(event.startDate));
    const total = targetDay.getTime() - start.getTime();
    if (total > 0) {
      const elapsed = today.getTime() - start.getTime();
      progressPercent = Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
    }
  }

  const unit = unitOverride ?? event.displayUnit;
  let primaryValue = `${absDays}`;
  let primaryUnit = '天';

  if (unit === 'workdays') {
    primaryValue = `${workdays}`;
    primaryUnit = '工作日';
  } else if (unit === 'weeks') {
    primaryValue = weeks > 0 ? `${weeks}週 ${remDaysAfterWeeks}天` : `${absDays}`;
    primaryUnit = weeks > 0 ? '' : '天';
  } else if (unit === 'months') {
    primaryValue = months > 0 ? `${months}月 ${remDaysAfterMonths}天` : `${absDays}`;
    primaryUnit = months > 0 ? '' : '天';
  } else if (unit === 'percent' && progressPercent !== null) {
    primaryValue = `${progressPercent}%`;
    primaryUnit = '進度';
  } else if (unit === 'hms') {
    primaryValue = `${absDays}d ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
    primaryUnit = '';
  }

  let statusLabel = '還有';
  if (event.mode === 'countup') {
    statusLabel = isToday ? '就在今天' : signedDays > 0 ? '距離開始' : '已經過';
  } else {
    statusLabel = isToday ? '就在今天' : isPast ? '已過去' : '還有';
  }

  return {
    absDays,
    signedDays,
    isToday,
    isPast,
    workdays,
    weeks,
    remDaysAfterWeeks,
    months,
    remDaysAfterMonths,
    hours,
    minutes,
    seconds,
    progressPercent,
    effectiveDateStr: formatYMD(targetDay),
    primaryValue,
    primaryUnit,
    statusLabel,
  };
}

export function getYearProgress(now: Date = new Date()) {
  const year = now.getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year + 1, 0, 1);
  const msPerDay = 24 * 60 * 60 * 1000;
  const totalDays = Math.round((end.getTime() - start.getTime()) / msPerDay);
  const dayOfYear = Math.floor((startOfDay(now).getTime() - start.getTime()) / msPerDay) + 1;
  const remainingDays = Math.max(0, totalDays - dayOfYear);
  const percent = Number(((dayOfYear / totalDays) * 100).toFixed(1));
  return { year, dayOfYear, totalDays, remainingDays, percent };
}

export function formatReadableDate(ymd: string): string {
  const d = parseLocalDate(ymd);
  const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 · ${weekdays[d.getDay()]}`;
}

export function formatShortDate(ymd: string): string {
  const d = parseLocalDate(ymd);
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  return `${d.getMonth() + 1}/${d.getDate()} (${weekdays[d.getDay()]})`;
}

export interface CalendarCell {
  ymd: string;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
}

export function getMonthCalendarGrid(
  year: number,
  monthZeroBased: number,
  weekStartsOnMonday: boolean,
  todayStr: string = todayYMD()
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthZeroBased, 1);
  const firstDow = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const offset = weekStartsOnMonday ? (firstDow === 0 ? 6 : firstDow - 1) : firstDow;

  const gridStart = addDays(firstOfMonth, -offset);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = addDays(gridStart, i);
    const ymd = formatYMD(d);
    cells.push({
      ymd,
      day: d.getDate(),
      inCurrentMonth: d.getMonth() === monthZeroBased,
      isToday: ymd === todayStr,
    });
  }
  return cells;
}

const DAILY_PROMPTS = [
  '今天最想完成的一件小事是什麼？',
  '記下一個今天讓你覺得不錯的瞬間。',
  '今天有沒有什麼想法值得先寫下來？',
  '明天醒來後，最優先要處理的事是什麼？',
  '今天在生活或學習上有什麼新發現？',
  '用一句話總結今天的狀態。',
  '這週最期待的事情是什麼？',
];

export function getDailyPrompt(ymd: string): string {
  const sum = ymd.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return DAILY_PROMPTS[sum % DAILY_PROMPTS.length];
}
