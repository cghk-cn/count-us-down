import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, InteractionManager, Platform } from 'react-native';

// Static require map so Metro bundles all 31 day icons cleanly
export const DAY_ICON_ASSETS: Record<number, number> = {
  1: require('../../assets/day-icons/day01.png'),
  2: require('../../assets/day-icons/day02.png'),
  3: require('../../assets/day-icons/day03.png'),
  4: require('../../assets/day-icons/day04.png'),
  5: require('../../assets/day-icons/day05.png'),
  6: require('../../assets/day-icons/day06.png'),
  7: require('../../assets/day-icons/day07.png'),
  8: require('../../assets/day-icons/day08.png'),
  9: require('../../assets/day-icons/day09.png'),
  10: require('../../assets/day-icons/day10.png'),
  11: require('../../assets/day-icons/day11.png'),
  12: require('../../assets/day-icons/day12.png'),
  13: require('../../assets/day-icons/day13.png'),
  14: require('../../assets/day-icons/day14.png'),
  15: require('../../assets/day-icons/day15.png'),
  16: require('../../assets/day-icons/day16.png'),
  17: require('../../assets/day-icons/day17.png'),
  18: require('../../assets/day-icons/day18.png'),
  19: require('../../assets/day-icons/day19.png'),
  20: require('../../assets/day-icons/day20.png'),
  21: require('../../assets/day-icons/day21.png'),
  22: require('../../assets/day-icons/day22.png'),
  23: require('../../assets/day-icons/day23.png'),
  24: require('../../assets/day-icons/day24.png'),
  25: require('../../assets/day-icons/day25.png'),
  26: require('../../assets/day-icons/day26.png'),
  27: require('../../assets/day-icons/day27.png'),
  28: require('../../assets/day-icons/day28.png'),
  29: require('../../assets/day-icons/day29.png'),
  30: require('../../assets/day-icons/day30.png'),
  31: require('../../assets/day-icons/day31.png'),
};

const ICON_DAY_KEY = '@countusdown/v2_icon_day';
// Give the bridge / first render time to settle before touching the native icon.
const STARTUP_GRACE_MS = 4000;

let enabled = false;
let applying = false;
let midnightTimer: ReturnType<typeof setTimeout> | null = null;
let catchUpTimer: ReturnType<typeof setTimeout> | null = null;

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function iconNameFor(date: Date): string {
  const day = Math.max(1, Math.min(31, date.getDate()));
  return `Day${day}`;
}

async function applyIcon(date: Date): Promise<void> {
  if (!enabled || applying || Platform.OS === 'web') return;
  if (AppState.currentState !== 'active') return;

  applying = true;
  try {
    // Load lazily so Expo Go / web builds never crash on a missing native module.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('expo-alternate-app-icons');
    if (
      mod &&
      mod.supportsAlternateIcons &&
      typeof mod.getAppIconName === 'function' &&
      typeof mod.setAlternateAppIcon === 'function'
    ) {
      const target = iconNameFor(date);
      let current: string | null = null;
      try {
        current = mod.getAppIconName();
      } catch {
        current = null;
      }
      if (current !== target) {
        await mod.setAlternateAppIcon(target);
      }
      try {
        await AsyncStorage.setItem(ICON_DAY_KEY, dayKey(date));
      } catch {
        // Storage failure should never affect the icon change.
      }
    }
  } catch {
    // Swallow native failures; the app must keep running.
  } finally {
    applying = false;
  }
}

function clearTimers(): void {
  if (midnightTimer !== null) {
    clearTimeout(midnightTimer);
    midnightTimer = null;
  }
  if (catchUpTimer !== null) {
    clearTimeout(catchUpTimer);
    catchUpTimer = null;
  }
}

function scheduleMidnight(): void {
  if (midnightTimer !== null) clearTimeout(midnightTimer);
  const now = new Date();
  // 00:00:03 local time, so we are safely past the day boundary.
  const next = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    3,
    0
  );
  const delay = Math.max(1000, next.getTime() - now.getTime());
  midnightTimer = setTimeout(() => {
    midnightTimer = null;
    if (AppState.currentState !== 'active') {
      // A foreground return will run the delayed catch-up below.
      scheduleMidnight();
      return;
    }
    void applyIcon(new Date()).then(() => scheduleMidnight());
  }, delay);
}

/**
 * Configure the daily icon scheduler. Never applies a new icon during startup.
 * If the phone missed midnight (app was closed), the icon is updated after a
 * grace period once the app is already running and interactive.
 */
export async function configureDynamicAppIcon(nextEnabled: boolean): Promise<void> {
  enabled = nextEnabled;
  clearTimers();
  if (!enabled || Platform.OS === 'web') return;

  let storedDay: string | null = null;
  try {
    storedDay = await AsyncStorage.getItem(ICON_DAY_KEY);
  } catch {
    storedDay = null;
  }

  const now = new Date();
  if (storedDay !== dayKey(now)) {
    catchUpTimer = setTimeout(() => {
      catchUpTimer = null;
      InteractionManager.runAfterInteractions(() => {
        void applyIcon(new Date());
      });
    }, STARTUP_GRACE_MS);
  }

  scheduleMidnight();
}

export function stopDynamicAppIcon(): void {
  enabled = false;
  clearTimers();
}
