import type { Task } from '@/store/types';

export type SearchHit =
  | {
      kind: 'task';
      task: Task;
      matchedField: 'title';
    }
  | {
      kind: 'subtask';
      task: Task;
      subtaskId: string;
      matchedField: 'title' | 'details' | 'location';
    };

export function searchTasks(tasks: Task[], query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  for (const task of tasks) {
    if (task.title.toLowerCase().includes(q)) {
      hits.push({ kind: 'task', task, matchedField: 'title' });
    }
    for (const sub of task.subtasks) {
      if (sub.title.toLowerCase().includes(q)) {
        hits.push({ kind: 'subtask', task, subtaskId: sub.id, matchedField: 'title' });
        continue;
      }
      if (sub.details && sub.details.toLowerCase().includes(q)) {
        hits.push({ kind: 'subtask', task, subtaskId: sub.id, matchedField: 'details' });
        continue;
      }
      if (sub.location?.label && sub.location.label.toLowerCase().includes(q)) {
        hits.push({ kind: 'subtask', task, subtaskId: sub.id, matchedField: 'location' });
      }
    }
  }
  return hits;
}
