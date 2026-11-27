import { Platform } from 'react-native';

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

export function syncDynamicAppIcon(dayOfMonth: number): boolean {
  if (Platform.OS === 'web') return false;
  const clamped = Math.max(1, Math.min(31, dayOfMonth));
  const iconName = `Day${clamped}`;
  try {
    // Dynamically require so Expo Go never crashes if native module isn't linked
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('expo-alternate-app-icons');
    if (
      mod &&
      mod.supportsAlternateIcons &&
      typeof mod.getAppIconName === 'function' &&
      typeof mod.setAlternateAppIcon === 'function'
    ) {
      const current = mod.getAppIconName();
      if (current !== iconName) {
        mod.setAlternateAppIcon(iconName).catch(() => {});
      }
      return true;
    }
  } catch {
    // Expected inside Expo Go sandbox; works automatically in standalone iOS/APK builds
  }
  return false;
}
