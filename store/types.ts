// Core data types for Subtick app

export type Location = {
  label: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters, for geofenced reminders
};

export type ReminderType = 'oneTime' | 'recurring' | 'location';

export type RecurringSchedule = {
  interval: 'daily' | 'weekly' | 'monthly' | 'yearly';
  frequency: number; // e.g., every 2 days, every 3 weeks
  time?: string; // time of day for recurring reminder (HH:mm format)
  daysOfWeek?: number[]; // for weekly: 0 (Sunday) to 6 (Saturday)
  dayOfMonth?: number; // for monthly/yearly: 1-31
  monthOfYear?: number; // for yearly: 1 (January) to 12 (December)
};

export type LocationTrigger = 'onArrival' | 'onDeparture';

export type Reminder = {
  type: ReminderType;
  fireAt?: number; // timestamp for oneTime reminders
  schedule?: RecurringSchedule; // for recurring reminders
  trigger?: LocationTrigger; // for location-based reminders
  notificationIds?: string[]; // OS notification IDs to cancel later (multiple for multi-day weekly)
  isActive: boolean; // whether the reminder is currently active
};

export type Subtask = {
  id: string;
  title: string;
  details?: string;
  isComplete: boolean;
  createdAt: number;
  completedAt?: number;
  dueDate?: number; // timestamp
  location?: Location;
  reminder?: Reminder;
};

export type Task = {
  id: string;
  title: string;
  dueDate?: number; // timestamp
  subtasks: Subtask[];
  createdAt: number;
  completedAt?: number; // derived from subtasks
};
