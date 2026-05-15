import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { FormField } from '@/components/FormField';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Colors } from '@/theme/colors';
import type { Reminder, RecurringSchedule } from '@/store/types';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']; // 0=Sun..6=Sat
const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]; // monthOfYear: 1=Jan..12=Dec
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; // Feb=29 to allow leap-day birthdays

type ReminderUiType = 'oneTime' | 'recurring';

export type SubtaskExtrasValue = {
  dueDate?: number;
  reminder?: Reminder;
};

interface Props {
  value: SubtaskExtrasValue;
  onChange: (v: SubtaskExtrasValue) => void;
}

const HOUR_MS = 60 * 60 * 1000;
const DEFAULT_RECURRING: RecurringSchedule = {
  interval: 'daily',
  frequency: 1,
  time: '09:00',
};

function defaultReminder(type: ReminderUiType, baseTs: number): Reminder {
  if (type === 'oneTime') {
    return { type: 'oneTime', fireAt: baseTs, isActive: true };
  }
  return { type: 'recurring', schedule: { ...DEFAULT_RECURRING }, isActive: true };
}

function defaultsForInterval(
  interval: RecurringSchedule['interval'],
  existing: RecurringSchedule | undefined
): RecurringSchedule {
  const now = new Date();
  const base: RecurringSchedule = { ...(existing ?? DEFAULT_RECURRING), interval };
  if (interval === 'weekly' && !base.daysOfWeek?.length) {
    base.daysOfWeek = [now.getDay()];
  }
  if ((interval === 'monthly' || interval === 'yearly') && !base.dayOfMonth) {
    base.dayOfMonth = now.getDate();
  }
  if (interval === 'yearly' && !base.monthOfYear) {
    base.monthOfYear = now.getMonth() + 1;
  }
  return base;
}

function parseHHmm(time: string | undefined): Date {
  const d = new Date();
  const [h, m] = (time ?? '09:00').split(':').map(Number);
  d.setHours(h ?? 9, m ?? 0, 0, 0);
  return d;
}

function fmtHHmm(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function SubtaskExtrasFields({ value, onChange }: Props) {
  const hasDue = value.dueDate !== undefined;
  const reminder = value.reminder;
  const reminderType: ReminderUiType | undefined =
    reminder?.type === 'oneTime' || reminder?.type === 'recurring'
      ? reminder.type
      : undefined;

  const dueDate = React.useMemo(
    () => new Date(value.dueDate ?? Date.now() + HOUR_MS),
    [value.dueDate]
  );

  const fireAtDate = React.useMemo(
    () => new Date(reminder?.fireAt ?? value.dueDate ?? Date.now() + HOUR_MS),
    [reminder?.fireAt, value.dueDate]
  );

  const recurringTimeDate = React.useMemo(
    () => parseHHmm(reminder?.schedule?.time),
    [reminder?.schedule?.time]
  );

  return (
    <>
      <FormField label="Due date">
        <View style={styles.row}>
          <Text style={styles.rowLabel}>{hasDue ? 'On' : 'No due date'}</Text>
          <Switch
            value={hasDue}
            onValueChange={(on) =>
              onChange({
                ...value,
                dueDate: on ? Date.now() + HOUR_MS : undefined,
              })
            }
            trackColor={{
              false: 'rgba(255,255,255,0.15)',
              true: Colors.accentSolid,
            }}
            thumbColor="white"
          />
        </View>
        {hasDue ? (
          <DateTimePicker
            value={dueDate}
            mode="datetime"
            display="compact"
            themeVariant="dark"
            onChange={(_, d) => d && onChange({ ...value, dueDate: d.getTime() })}
            style={styles.picker}
          />
        ) : null}
      </FormField>

      <FormField label="Reminder">
        <View style={styles.row}>
          <Text style={styles.rowLabel}>
            {reminder?.isActive ? 'On' : 'Off'}
          </Text>
          <Switch
            value={!!reminder?.isActive}
            onValueChange={(on) =>
              onChange({
                ...value,
                reminder: on
                  ? defaultReminder('oneTime', value.dueDate ?? Date.now() + HOUR_MS)
                  : undefined,
              })
            }
            trackColor={{
              false: 'rgba(255,255,255,0.15)',
              true: Colors.accentSolid,
            }}
            thumbColor="white"
          />
        </View>

        {reminder?.isActive && reminderType ? (
          <View style={styles.reminderBody}>
            <SegmentedControl<ReminderUiType>
              options={[
                { value: 'oneTime', label: 'Once' },
                { value: 'recurring', label: 'Recurring' },
              ]}
              value={reminderType}
              onChange={(t) =>
                onChange({
                  ...value,
                  reminder: defaultReminder(
                    t,
                    value.dueDate ?? Date.now() + HOUR_MS
                  ),
                })
              }
            />

            {reminderType === 'oneTime' ? (
              <DateTimePicker
                value={fireAtDate}
                mode="datetime"
                display="compact"
                themeVariant="dark"
                onChange={(_, d) =>
                  d &&
                  onChange({
                    ...value,
                    reminder: {
                      type: 'oneTime',
                      fireAt: d.getTime(),
                      isActive: true,
                    },
                  })
                }
                style={styles.picker}
              />
            ) : (
              <View style={{ gap: 12 }}>
                <SegmentedControl<RecurringSchedule['interval']>
                  options={[
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'monthly', label: 'Monthly' },
                    { value: 'yearly', label: 'Yearly' },
                  ]}
                  value={reminder.schedule?.interval ?? 'daily'}
                  onChange={(interval) =>
                    onChange({
                      ...value,
                      reminder: {
                        type: 'recurring',
                        schedule: defaultsForInterval(interval, reminder.schedule),
                        isActive: true,
                      },
                    })
                  }
                />

                {reminder.schedule?.interval === 'weekly' ? (
                  <WeekdayPicker
                    value={reminder.schedule?.daysOfWeek ?? []}
                    onChange={(days) =>
                      onChange({
                        ...value,
                        reminder: {
                          type: 'recurring',
                          schedule: {
                            ...(reminder.schedule ?? DEFAULT_RECURRING),
                            daysOfWeek: days,
                          },
                          isActive: true,
                        },
                      })
                    }
                  />
                ) : null}

                {reminder.schedule?.interval === 'monthly' ? (
                  <MonthDayPicker
                    value={reminder.schedule?.dayOfMonth ?? new Date().getDate()}
                    maxDays={31}
                    onChange={(day) =>
                      onChange({
                        ...value,
                        reminder: {
                          type: 'recurring',
                          schedule: {
                            ...(reminder.schedule ?? DEFAULT_RECURRING),
                            dayOfMonth: day,
                          },
                          isActive: true,
                        },
                      })
                    }
                  />
                ) : null}

                {reminder.schedule?.interval === 'yearly' ? (
                  <View style={{ gap: 10 }}>
                    <MonthPicker
                      value={
                        reminder.schedule?.monthOfYear ?? new Date().getMonth() + 1
                      }
                      onChange={(month) => {
                        const maxDay = DAYS_IN_MONTH[month - 1];
                        const currentDay =
                          reminder.schedule?.dayOfMonth ?? new Date().getDate();
                        onChange({
                          ...value,
                          reminder: {
                            type: 'recurring',
                            schedule: {
                              ...(reminder.schedule ?? DEFAULT_RECURRING),
                              monthOfYear: month,
                              dayOfMonth: Math.min(currentDay, maxDay),
                            },
                            isActive: true,
                          },
                        });
                      }}
                    />
                    <MonthDayPicker
                      value={reminder.schedule?.dayOfMonth ?? new Date().getDate()}
                      maxDays={
                        DAYS_IN_MONTH[
                          (reminder.schedule?.monthOfYear ??
                            new Date().getMonth() + 1) - 1
                        ]
                      }
                      onChange={(day) =>
                        onChange({
                          ...value,
                          reminder: {
                            type: 'recurring',
                            schedule: {
                              ...(reminder.schedule ?? DEFAULT_RECURRING),
                              dayOfMonth: day,
                            },
                            isActive: true,
                          },
                        })
                      }
                    />
                  </View>
                ) : null}

                <View style={styles.timeRow}>
                  <Text style={styles.rowLabel}>Time</Text>
                  <DateTimePicker
                    value={recurringTimeDate}
                    mode="time"
                    display="compact"
                    themeVariant="dark"
                    onChange={(_, d) =>
                      d &&
                      onChange({
                        ...value,
                        reminder: {
                          type: 'recurring',
                          schedule: {
                            ...(reminder.schedule ?? DEFAULT_RECURRING),
                            time: fmtHHmm(d),
                          },
                          isActive: true,
                        },
                      })
                    }
                  />
                </View>
              </View>
            )}
          </View>
        ) : null}
      </FormField>
    </>
  );
}

function WeekdayPicker({
  value,
  onChange,
}: {
  value: number[];
  onChange: (days: number[]) => void;
}) {
  const toggle = (day: number) => {
    const set = new Set(value);
    if (set.has(day)) set.delete(day);
    else set.add(day);
    onChange(Array.from(set).sort((a, b) => a - b));
  };
  return (
    <View style={styles.weekRow}>
      {WEEKDAY_LABELS.map((label, idx) => {
        const selected = value.includes(idx);
        return (
          <Pressable
            key={idx}
            onPress={() => toggle(idx)}
            style={[styles.dayChip, selected && styles.dayChipOn]}
            hitSlop={4}
          >
            <Text style={[styles.dayChipText, selected && styles.dayChipTextOn]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function MonthDayPicker({
  value,
  maxDays,
  onChange,
}: {
  value: number;
  maxDays: number;
  onChange: (day: number) => void;
}) {
  const days = React.useMemo(
    () => Array.from({ length: maxDays }, (_, i) => i + 1),
    [maxDays]
  );
  return (
    <View style={styles.monthGrid}>
      {days.map((d) => {
        const selected = d === value;
        return (
          <Pressable
            key={d}
            onPress={() => onChange(d)}
            style={[styles.monthChip, selected && styles.dayChipOn]}
            hitSlop={2}
          >
            <Text style={[styles.dayChipText, selected && styles.dayChipTextOn]}>
              {d}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function MonthPicker({
  value,
  onChange,
}: {
  value: number; // 1=Jan..12=Dec
  onChange: (month: number) => void;
}) {
  return (
    <View style={styles.monthRow}>
      {MONTH_LABELS.map((label, idx) => {
        const month = idx + 1;
        const selected = month === value;
        return (
          <Pressable
            key={month}
            onPress={() => onChange(month)}
            style={[styles.monthLabelChip, selected && styles.dayChipOn]}
            hitSlop={2}
          >
            <Text style={[styles.dayChipText, selected && styles.dayChipTextOn]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: { color: Colors.text.secondary, fontSize: 15 },
  picker: { marginTop: 12, alignSelf: 'flex-start' },
  reminderBody: {
    marginTop: 14,
    gap: 12,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipOn: {
    backgroundColor: Colors.accentSolid,
  },
  dayChipText: {
    color: Colors.text.secondary,
    fontSize: 13,
    fontWeight: '600',
  },
  dayChipTextOn: {
    color: 'white',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  monthChip: {
    width: 36,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  monthLabelChip: {
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
