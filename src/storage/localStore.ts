import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AppBackupPayload,
  AppSettings,
  Category,
  CountdownEvent,
  DailyNote,
} from '../types';
import {
  createSeedEvents,
  createSeedNotes,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
} from '../data/seedData';

const KEYS = {
  EVENTS: '@countusdown/events_v1',
  NOTES: '@countusdown/notes_v1',
  CATEGORIES: '@countusdown/categories_v1',
  SETTINGS: '@countusdown/settings_v1',
  INITIALIZED: '@countusdown/initialized_v1',
};

export interface LoadedState {
  events: CountdownEvent[];
  notes: DailyNote[];
  categories: Category[];
  settings: AppSettings;
}

export async function loadAllLocalData(): Promise<LoadedState> {
  try {
    const initialized = await AsyncStorage.getItem(KEYS.INITIALIZED);
    if (!initialized) {
      const seedEvents = createSeedEvents();
      const seedNotes = createSeedNotes();
      await saveAllLocalData({
        events: seedEvents,
        notes: seedNotes,
        categories: DEFAULT_CATEGORIES,
        settings: DEFAULT_SETTINGS,
      });
      await AsyncStorage.setItem(KEYS.INITIALIZED, 'true');
      return {
        events: seedEvents,
        notes: seedNotes,
        categories: DEFAULT_CATEGORIES,
        settings: DEFAULT_SETTINGS,
      };
    }

    const [rawEvents, rawNotes, rawCategories, rawSettings] = await Promise.all([
      AsyncStorage.getItem(KEYS.EVENTS),
      AsyncStorage.getItem(KEYS.NOTES),
      AsyncStorage.getItem(KEYS.CATEGORIES),
      AsyncStorage.getItem(KEYS.SETTINGS),
    ]);

    return {
      events: rawEvents ? JSON.parse(rawEvents) : [],
      notes: rawNotes ? JSON.parse(rawNotes) : [],
      categories: rawCategories ? JSON.parse(rawCategories) : DEFAULT_CATEGORIES,
      settings: rawSettings
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(rawSettings) }
        : DEFAULT_SETTINGS,
    };
  } catch {
    return {
      events: createSeedEvents(),
      notes: createSeedNotes(),
      categories: DEFAULT_CATEGORIES,
      settings: DEFAULT_SETTINGS,
    };
  }
}

export async function saveEvents(events: CountdownEvent[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.EVENTS, JSON.stringify(events));
}

export async function saveNotes(notes: DailyNote[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
}

export async function saveCategories(categories: Category[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CATEGORIES, JSON.stringify(categories));
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function saveAllLocalData(state: LoadedState): Promise<void> {
  await Promise.all([
    saveEvents(state.events),
    saveNotes(state.notes),
    saveCategories(state.categories),
    saveSettings(state.settings),
  ]);
}

export function buildBackupJson(state: LoadedState): string {
  const payload: AppBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    ...state,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): LoadedState {
  const parsed = JSON.parse(raw) as Partial<AppBackupPayload>;
  if (!Array.isArray(parsed.events) || !Array.isArray(parsed.notes)) {
    throw new Error('備份格式不正確：缺少 events 或 notes 陣列');
  }
  return {
    events: parsed.events,
    notes: parsed.notes,
    categories:
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : DEFAULT_CATEGORIES,
    settings: {
      ...DEFAULT_SETTINGS,
      ...(parsed.settings ?? {}),
    },
  };
}
