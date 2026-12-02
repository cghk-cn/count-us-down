import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AestheticThemeId,
  AppBackupPayload,
  AppSettings,
  CountdownEvent,
  DailyNote,
} from '../types';
import {
  createSeedEvents,
  createSeedNotes,
  DEFAULT_SETTINGS,
} from '../data/seedData';

const KEYS = {
  EVENTS: '@countusdown/v2_events',
  NOTES: '@countusdown/v2_notes',
  SETTINGS: '@countusdown/v2_settings',
  INIT: '@countusdown/v2_init',
};

export interface LoadedState {
  events: CountdownEvent[];
  notes: DailyNote[];
  settings: AppSettings;
}

function normalizeThemeId(raw?: string): AestheticThemeId {
  if (raw === 'subculture') return 'neon';
  if (
    raw === 'japanese' ||
    raw === 'korean' ||
    raw === 'freshGreen' ||
    raw === 'calmSea' ||
    raw === 'softPink' ||
    raw === 'neon' ||
    raw === 'pureMono'
  ) {
    return raw;
  }
  return 'japanese';
}

export async function loadAllLocalData(): Promise<LoadedState> {
  try {
    const initialized = await AsyncStorage.getItem(KEYS.INIT);
    if (!initialized) {
      const state: LoadedState = {
        events: createSeedEvents(),
        notes: createSeedNotes(),
        settings: DEFAULT_SETTINGS,
      };
      await saveAllLocalData(state);
      await AsyncStorage.setItem(KEYS.INIT, '1');
      return state;
    }

    const [rawEvents, rawNotes, rawSettings] = await Promise.all([
      AsyncStorage.getItem(KEYS.EVENTS),
      AsyncStorage.getItem(KEYS.NOTES),
      AsyncStorage.getItem(KEYS.SETTINGS),
    ]);

    const parsedSettings = rawSettings ? JSON.parse(rawSettings) : {};

    return {
      events: rawEvents ? JSON.parse(rawEvents) : [],
      notes: rawNotes ? JSON.parse(rawNotes) : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...parsedSettings,
        themeId: normalizeThemeId(parsedSettings.themeId),
      },
    };
  } catch {
    return {
      events: createSeedEvents(),
      notes: createSeedNotes(),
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

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function saveAllLocalData(state: LoadedState): Promise<void> {
  await Promise.all([
    saveEvents(state.events),
    saveNotes(state.notes),
    saveSettings(state.settings),
  ]);
}

export function buildBackupJson(state: LoadedState): string {
  const payload: AppBackupPayload = {
    version: 3,
    exportedAt: new Date().toISOString(),
    ...state,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): LoadedState {
  const parsed = JSON.parse(raw) as Partial<AppBackupPayload>;
  if (!Array.isArray(parsed.events) || !Array.isArray(parsed.notes)) {
    throw new Error('Invalid backup payload');
  }
  const s = (parsed.settings ?? {}) as Partial<AppSettings>;
  return {
    events: parsed.events,
    notes: parsed.notes,
    settings: {
      ...DEFAULT_SETTINGS,
      ...s,
      themeId: normalizeThemeId(s.themeId),
    },
  };
}
