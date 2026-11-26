import { AppSettings, Category, CountdownEvent, DailyNote } from '../types';
import { addDays, formatYMD } from '../utils/dateEngine';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'life', name: '生活', emoji: '🏠', color: '#FF6600' },
  { id: 'anniversary', name: '紀念日', emoji: '✨', color: '#EC4899' },
  { id: 'travel', name: '旅行', emoji: '✈️', color: '#06B6D4' },
  { id: 'study', name: '學業', emoji: '📚', color: '#3B82F6' },
  { id: 'birthday', name: '生日', emoji: '🎂', color: '#F59E0B' },
  { id: 'goal', name: '目標', emoji: '🎯', color: '#00C087' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  themeId: 'obsidian',
  accentColor: '#FF6600',
  fontStyle: 'mono',
  cornerStyle: 'balanced',
  layoutMode: 'cards',
  showYearProgress: true,
  showLiveSeconds: true,
  defaultDisplayUnit: 'days',
  weekStartsOnMonday: true,
  userDisplayName: 'Count Us Down',
  dailyPromptEnabled: true,
};

export function createSeedEvents(now: Date = new Date()): CountdownEvent[] {
  const todayStr = formatYMD(now);
  const nextYear = now.getFullYear() + 1;

  return [
    {
      id: 'evt-newyear',
      title: `${nextYear} 新年倒數`,
      subtitle: '迎接下一個階段的開始',
      targetDate: `${nextYear}-01-01`,
      targetTime: '00:00',
      startDate: `${now.getFullYear()}-01-01`,
      mode: 'countdown',
      repeat: 'yearly',
      categoryId: 'life',
      emoji: '🎆',
      accentColor: '#FF6600',
      gradientId: 'ember',
      cardStyle: 'gradient',
      displayUnit: 'days',
      pinned: true,
      milestones: [
        { id: 'm1', title: '整理今年回顧清單', done: true },
        { id: 'm2', title: '定好明年三個核心目標', done: false },
        { id: 'm3', title: '約朋友跨年吃飯', done: false },
      ],
      note: '保持節奏，把今年還沒收尾的事穩穩做完。',
      createdAt: todayStr,
    },
    {
      id: 'evt-trip',
      title: '冬季日本小旅行',
      subtitle: '東京 · 輕井澤 5 天',
      targetDate: formatYMD(addDays(now, 42)),
      startDate: formatYMD(addDays(now, -18)),
      mode: 'countdown',
      repeat: 'none',
      categoryId: 'travel',
      emoji: '✈️',
      accentColor: '#06B6D4',
      gradientId: 'midnight',
      cardStyle: 'gradient',
      displayUnit: 'days',
      pinned: false,
      milestones: [
        { id: 't1', title: '確認機票與行李額度', done: true },
        { id: 't2', title: '預訂溫泉旅館', done: true },
        { id: 't3', title: '規劃咖啡店與餐廳清單', done: false },
      ],
      note: '記得帶行動電源和保暖手套。',
      createdAt: todayStr,
    },
    {
      id: 'evt-semester',
      title: '學期期末報告截稿',
      subtitle: '收尾與簡報排練',
      targetDate: formatYMD(addDays(now, 14)),
      startDate: formatYMD(addDays(now, -16)),
      mode: 'countdown',
      repeat: 'none',
      categoryId: 'study',
      emoji: '📚',
      accentColor: '#3B82F6',
      gradientId: 'none',
      cardStyle: 'matte',
      displayUnit: 'workdays',
      pinned: false,
      milestones: [
        { id: 's1', title: '完成初稿與資料核對', done: true },
        { id: 's2', title: '潤飾排版與最終檢查', done: false },
      ],
      createdAt: todayStr,
    },
    {
      id: 'evt-habit',
      title: '規律運動打卡',
      subtitle: '已堅持天數（正數日）',
      targetDate: formatYMD(addDays(now, -68)),
      mode: 'countup',
      repeat: 'none',
      categoryId: 'goal',
      emoji: '🏃',
      accentColor: '#00C087',
      gradientId: 'emerald',
      cardStyle: 'gradient',
      displayUnit: 'days',
      pinned: false,
      milestones: [],
      note: '每週至少三次重訓或慢跑，狀態明顯比以前好。',
      createdAt: todayStr,
    },
  ];
}

export function createSeedNotes(now: Date = new Date()): DailyNote[] {
  const todayStr = formatYMD(now);
  const yesterdayStr = formatYMD(addDays(now, -1));
  const twoDaysAgoStr = formatYMD(addDays(now, -2));

  return [
    {
      id: 'note-today-1',
      date: todayStr,
      title: '今天的生活節奏',
      content:
        '早上先把重要的事排好順序，下午留一段空檔去喝杯咖啡、散步吹吹風。晚上早點休息，不熬夜滑手機。',
      mood: 'focused',
      tags: ['日常', '節奏'],
      checklist: [
        { id: 'c1', text: '把這週的待辦事項整理完', done: true },
        { id: 'c2', text: '下午運動 40 分鐘', done: false },
        { id: 'c3', text: '睡前看 20 頁書', done: false },
      ],
      pinned: true,
      colorAccent: '#FF6600',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    {
      id: 'note-prev-1',
      date: yesterdayStr,
      title: '隨手記：週末想去的地方',
      content:
        '經過一家很安靜的手沖咖啡館，燈光偏暗但木質桌很舒服，下次可以帶書或電腦去坐一個下午。',
      mood: 'calm',
      tags: ['探店', '靈感'],
      checklist: [],
      pinned: false,
      colorAccent: '#00C087',
      createdAt: addDays(now, -1).toISOString(),
      updatedAt: addDays(now, -1).toISOString(),
    },
    {
      id: 'note-prev-2',
      date: twoDaysAgoStr,
      title: '小結',
      content: '把桌面和手機主畫面重新整理了一遍，清爽很多，專注力也跟著回來了。',
      mood: 'happy',
      tags: ['整理'],
      checklist: [],
      pinned: false,
      createdAt: addDays(now, -2).toISOString(),
      updatedAt: addDays(now, -2).toISOString(),
    },
  ];
}
