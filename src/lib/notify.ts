import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Lesson, Task } from '../data/model';
import { fromMin, toMin } from './time';

/**
 * Локальные напоминания (без сервера): о дедлайнах и о начале пар.
 * Работают на iOS и Android, в том числе в Expo Go. В браузере — не поддерживаются.
 */
export const notificationsSupported = Platform.OS !== 'web';

if (notificationsSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensurePermission() {
  if (!notificationsSupported) return false;
  try {
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    return req.granted;
  } catch {
    return false;
  }
}

export async function syncNotifications(opts: {
  tasks: Task[];
  lessons: Lesson[];
  remindDeadlines: boolean;
  remindClass: boolean;
  remindMinutes: number;
}) {
  if (!notificationsSupported) return;
  try {
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    const now = Date.now();

    if (opts.remindDeadlines) {
      for (const t of opts.tasks) {
        if (t.done || !t.remind) continue;
        const when = new Date(t.due).getTime() - t.remind * 60000;
        if (when <= now) continue;
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Скоро срок сдачи', body: t.title, data: { href: `/tasks/${t.id}` } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
        });
      }
    }

    if (opts.remindClass) {
      for (const l of opts.lessons) {
        let m = toMin(l.start) - opts.remindMinutes;
        let wd = l.weekday;
        if (m < 0) {
          m += 24 * 60;
          wd = wd === 1 ? 7 : wd - 1;
        }
        const [h, min] = fromMin(m).split(':').map(Number);
        await Notifications.scheduleNotificationAsync({
          content: { title: `Через ${opts.remindMinutes} мин: ${l.title}`, body: `${l.start}, аудитория ${l.roomId}`, data: { href: `/schedule/class/${l.id}` } },
          // В expo-notifications неделя начинается с воскресенья: 1 = ВС, 2 = ПН …
          trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: (wd % 7) + 1, hour: h, minute: min },
        });
      }
    }
  } catch {
    // Напоминания — дополнительная функция: ошибка не должна ломать приложение.
  }
}
