import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { CountdownEvent, LanguageCode } from '../types';
import { addDays, getEffectiveTargetDate } from './dateEngine';

try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch {
  // Ignore in unsupported environments
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    if (existing === 'granted') return true;
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  } catch {
    return false;
  }
}

export async function syncAllEventNotifications(
  events: CountdownEvent[],
  globalEnabled: boolean,
  lang: LanguageCode
): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!globalEnabled) return;

    const now = new Date();
    for (const ev of events) {
      if (!ev.reminderEnabled || ev.mode !== 'countdown') continue;

      const target = getEffectiveTargetDate(ev, now);
      const rMode = ev.reminderMode ?? 'sameDayTime';
      let triggerDate: Date;
      let body: string;

      if (rMode === 'sameDayTime') {
        const [hhStr, mmStr] = (ev.reminderTime || '09:00').split(':');
        const hh = Math.max(0, Math.min(23, parseInt(hhStr, 10) || 9));
        const mm = Math.max(0, Math.min(59, parseInt(mmStr, 10) || 0));
        triggerDate = new Date(target.getTime());
        triggerDate.setHours(hh, mm, 0, 0);
        body =
          lang === 'en'
            ? `${ev.title} is today.`
            : lang === 'zh-CN'
            ? `今天就是「${ev.title}」的日子。`
            : `今天就是「${ev.title}」的日子。`;
      } else {
        const daysBefore = Math.max(1, ev.reminderDaysBefore ?? 1);
        triggerDate = addDays(target, -daysBefore);
        triggerDate.setHours(9, 0, 0, 0);
        body =
          lang === 'en'
            ? `${daysBefore} day(s) left until ${ev.title}.`
            : lang === 'zh-CN'
            ? `距离「${ev.title}」还有 ${daysBefore} 天。`
            : `距離「${ev.title}」還有 ${daysBefore} 天。`;
      }

      if (triggerDate.getTime() <= now.getTime()) continue;

      await Notifications.scheduleNotificationAsync({
        content: {
          title: ev.title,
          body,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
        },
      });
    }
  } catch {
    // Gracefully ignore in Expo Go / simulators without push capability
  }
}
