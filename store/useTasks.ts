import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Task, Subtask, Location, Reminder } from './types';

// Re-export types for backward compatibility
export type { Task, Subtask, Location, Reminder };

type State = {
  tasks: Task[];
  addTask: (title: string, dueDate?: number) => void;
  editTask: (id: string, updates: Partial<Pick<Task, 'title' | 'dueDate'>>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  addSubtask: (
    taskId: string,
    title: string,
    extras?: Partial<Pick<Subtask, 'details' | 'dueDate' | 'location' | 'reminder'>>
  ) => string | undefined;
  editSubtask: (
    taskId: string,
    subtaskId: string,
    updates: Partial<Pick<Subtask, 'title' | 'details' | 'dueDate' | 'location' | 'reminder'>>
  ) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  toggleSubtaskComplete: (taskId: string, subtaskId: string) => void;
  setSubtaskDueDate: (taskId: string, subtaskId: string, dueDate?: number) => void;
  setSubtaskLocation: (taskId: string, subtaskId: string, location?: Location) => void;
  setSubtaskReminder: (taskId: string, subtaskId: string, reminder?: Reminder) => void;
};

const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const refreshTask = (task: Task): Task => {
  if (task.subtasks.length === 0) return task;
  const allDone = task.subtasks.every((s) => s.isComplete);
  if (allDone && !task.completedAt) return { ...task, completedAt: Date.now() };
  if (!allDone && task.completedAt) return { ...task, completedAt: undefined };
  return task;
};

export const useTasks = create<State>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (title, dueDate) =>
        set((s) => ({
          tasks: [
            ...s.tasks,
            {
              id: uid(),
              title,
              dueDate,
              subtasks: [],
              createdAt: Date.now(),
            },
          ],
        })),
      editTask: (id, updates) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      deleteTask: (id) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      toggleTaskComplete: (id) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== id) return t;
            if (t.subtasks.length > 0) return t;
            return {
              ...t,
              completedAt: t.completedAt ? undefined : Date.now(),
            };
          }),
        })),
      addSubtask: (taskId, title, extras) => {
        const newId = uid();
        let added = false;
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            added = true;
            const newSub: Subtask = {
              id: newId,
              title,
              isComplete: false,
              createdAt: Date.now(),
              ...extras,
            };
            return refreshTask({ ...t, subtasks: [...t.subtasks, newSub] });
          }),
        }));
        return added ? newId : undefined;
      },
      editSubtask: (taskId, subtaskId, updates) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, ...updates } : st
              ),
            };
          }),
        })),
      deleteSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return refreshTask({
              ...t,
              subtasks: t.subtasks.filter((st) => st.id !== subtaskId),
            });
          }),
        })),
      toggleSubtaskComplete: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return refreshTask({
              ...t,
              subtasks: t.subtasks.map((st) => {
                if (st.id !== subtaskId) return st;
                const nowComplete = !st.isComplete;
                return {
                  ...st,
                  isComplete: nowComplete,
                  completedAt: nowComplete ? Date.now() : undefined,
                };
              }),
            });
          }),
        })),
      setSubtaskDueDate: (taskId, subtaskId, dueDate) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, dueDate } : st
              ),
            };
          }),
        })),
      setSubtaskLocation: (taskId, subtaskId, location) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, location } : st
              ),
            };
          }),
        })),
      setSubtaskReminder: (taskId, subtaskId, reminder) =>
        set((s) => ({
          tasks: s.tasks.map((t) => {
            if (t.id !== taskId) return t;
            return {
              ...t,
              subtasks: t.subtasks.map((st) =>
                st.id === subtaskId ? { ...st, reminder } : st
              ),
            };
          }),
        })),
    }),
    {
      name: 'subtick-tasks',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function sortedTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const aDone = !!a.completedAt;
    const bDone = !!b.completedAt;
    if (aDone !== bDone) return aDone ? 1 : -1;
    if (!aDone) return a.createdAt - b.createdAt;
    return (b.completedAt ?? 0) - (a.completedAt ?? 0);
  });
}
