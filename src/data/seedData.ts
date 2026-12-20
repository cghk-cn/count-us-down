import { AppSettings, CountdownEvent, DailyNote } from '../types';

export const CATEGORY_KEYS = [
  'life',
  'anniversary',
  'travel',
  'study',
  'birthday',
] as const;

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'zh-HK',
  themeId: 'japanese',
  fontSize: 'small',
  fontStyle: 'songti',
  notificationsEnabled: false,
  hapticsEnabled: true,
  autoDynamicIcon: true,
};

// No preset events or notes — clean empty slate on fresh install
export function createSeedEvents(): CountdownEvent[] {
  return [];
}

export function createSeedNotes(): DailyNote[] {
  return [];
}
