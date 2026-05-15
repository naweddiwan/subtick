import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Reminder, Subtask, Task } from '@/store/types';

let permissionsRequested = false;
let channelEnsured = false;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android' || channelEnsured) return;
  channelEnsured = true;
  try {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      sound: 'default',
    });
  } catch (e) {
    console.warn('Failed to create notification channel', e);
  }
}

export async function ensurePermissions(): Promise<boolean> {
  await ensureAndroidChannel();
  if (permissionsRequested) {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  }
  permissionsRequested = true;
  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') return true;
  const requested = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: true },
  });
  return requested.status === 'granted';
}

function buildTriggers(reminder: Reminder): Notifications.NotificationTriggerInput[] {
  if (reminder.type === 'oneTime' && reminder.fireAt) {
    if (reminder.fireAt <= Date.now()) return [];
    return [
      {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(reminder.fireAt),
      },
    ];
  }
  if (reminder.type === 'recurring' && reminder.schedule) {
    const [h, m] = (reminder.schedule.time ?? '09:00').split(':').map(Number);
    const hour = Number.isFinite(h) ? h : 9;
    const minute = Number.isFinite(m) ? m : 0;
    if (reminder.schedule.interval === 'daily') {
      return [
        {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour,
          minute,
        },
      ];
    }
    if (reminder.schedule.interval === 'weekly') {
      const days = reminder.schedule.daysOfWeek?.length
        ? reminder.schedule.daysOfWeek
        : [new Date().getDay()];
      return days.map((d) => ({
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: d + 1, // expo weekday: 1=Sun..7=Sat
        hour,
        minute,
      }));
    }
    if (reminder.schedule.interval === 'monthly') {
      return [
        {
          type: Notifications.SchedulableTriggerInputTypes.MONTHLY,
          day: reminder.schedule.dayOfMonth ?? new Date().getDate(),
          hour,
          minute,
        },
      ];
    }
    if (reminder.schedule.interval === 'yearly') {
      const now = new Date();
      return [
        {
          type: Notifications.SchedulableTriggerInputTypes.YEARLY,
          month: (reminder.schedule.monthOfYear ?? now.getMonth() + 1) - 1, // expo YEARLY uses 0=Jan..11=Dec
          day: reminder.schedule.dayOfMonth ?? now.getDate(),
          hour,
          minute,
        },
      ];
    }
  }
  return [];
}

export async function scheduleReminder(
  subtask: Subtask,
  taskTitle?: string
): Promise<string[]> {
  if (!subtask.reminder?.isActive || subtask.isComplete) return [];
  const triggers = buildTriggers(subtask.reminder);
  if (triggers.length === 0) return [];
  const granted = await ensurePermissions();
  if (!granted) return [];
  const ids: string[] = [];
  for (const trigger of triggers) {
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: subtask.title,
          body: taskTitle ? `From: ${taskTitle}` : undefined,
          data: { subtaskId: subtask.id },
          ...(Platform.OS === 'android' ? { channelId: 'default' } : {}),
        },
        trigger,
      });
      ids.push(id);
    } catch (e) {
      console.warn('scheduleNotificationAsync failed', e);
    }
  }
  return ids;
}

export async function cancelReminders(ids?: string[]): Promise<void> {
  if (!ids?.length) return;
  for (const id of ids) {
    try {
      await Notifications.cancelScheduledNotificationAsync(id);
    } catch {
      // already cancelled or no longer exists; safe to ignore
    }
  }
}

export async function rescheduleAll(tasks: Task[]): Promise<
  { taskId: string; subtaskId: string; notificationIds: string[] }[]
> {
  if (Platform.OS === 'web') return [];
  await Notifications.cancelAllScheduledNotificationsAsync();
  const created: {
    taskId: string;
    subtaskId: string;
    notificationIds: string[];
  }[] = [];
  for (const task of tasks) {
    for (const sub of task.subtasks) {
      if (!sub.reminder?.isActive || sub.isComplete) continue;
      const ids = await scheduleReminder(sub, task.title);
      if (ids.length) {
        created.push({ taskId: task.id, subtaskId: sub.id, notificationIds: ids });
      }
    }
  }
  return created;
}
