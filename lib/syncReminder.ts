import { useTasks } from '@/store/useTasks';
import { cancelReminders, scheduleReminder } from './reminders';

function sameIds(a: string[] | undefined, b: string[]): boolean {
  if (!a) return b.length === 0;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

export async function syncSubtaskReminder(
  taskId: string,
  subtaskId: string
): Promise<void> {
  const task = useTasks
    .getState()
    .tasks.find((t) => t.id === taskId);
  const subtask = task?.subtasks.find((s) => s.id === subtaskId);
  if (!task || !subtask) return;

  await cancelReminders(subtask.reminder?.notificationIds);

  const newIds = await scheduleReminder(subtask, task.title);

  const currentReminder = subtask.reminder;
  if (!currentReminder) return;
  if (sameIds(currentReminder.notificationIds, newIds)) return;
  useTasks.getState().editSubtask(taskId, subtaskId, {
    reminder: {
      ...currentReminder,
      notificationIds: newIds.length ? newIds : undefined,
    },
  });
}
