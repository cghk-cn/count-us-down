export type LanguageCode = 'zh-HK' | 'zh-CN' | 'en';

export type AestheticThemeId =
  | 'japanese'
  | 'korean'
  | 'freshGreen'
  | 'calmSea'
  | 'softPink'
  | 'neon'
  | 'pureMono';

export type FontSizePreset = 'small' | 'medium' | 'large';

export type FontStylePreset = 'system' | 'songti' | 'boldSans';

export type DisplayUnit = 'days' | 'months' | 'yearsMonths';

export type CountdownMode = 'countdown' | 'countup';

export type RepeatRule = 'none' | 'weekly' | 'monthly' | 'yearly';

export type ReminderMode = 'sameDayTime' | 'daysBefore';

export interface CountdownEvent {
  id: string;
  title: string;
  targetDate: string; // YYYY-MM-DD
  mode: CountdownMode;
  repeat: RepeatRule;
  category: string;
  pinned: boolean;
  displayUnit?: DisplayUnit;
  note?: string;
  backgroundImageUri?: string; // Outer 1:1 frame background
  cardBackgroundImageUri?: string; // Replaces the calendar card backdrop itself
  textColor?: string; // Custom countdown numeral/date font color
  reminderEnabled?: boolean;
  reminderMode?: ReminderMode;
  reminderTime?: string; // HH:mm for sameDayTime
  reminderDaysBefore?: number; // integer >= 1 for daysBefore
  createdAt: string;
}

export interface DailyNote {
  id: string;
  date: string; // YYYY-MM-DD
  content: string;
  title?: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  language: LanguageCode;
  themeId: AestheticThemeId;
  fontSize: FontSizePreset;
  fontStyle?: FontStylePreset;
  notificationsEnabled: boolean;
  hapticsEnabled: boolean;
  autoDynamicIcon: boolean;
}

export interface AppBackupPayload {
  version: number;
  exportedAt: string;
  events: CountdownEvent[];
  notes: DailyNote[];
  settings: AppSettings;
}

export type TabKey = 'countdown' | 'notes' | 'settings';
