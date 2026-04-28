import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

import { FormField } from '@/components/FormField';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Colors } from '@/theme/colors';
import type { Reminder, RecurringSchedule } from '@/store/types';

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
                  ]}
                  value={reminder.schedule?.interval ?? 'daily'}
                  onChange={(interval) =>
                    onChange({
                      ...value,
                      reminder: {
                        type: 'recurring',
                        schedule: {
                          ...(reminder.schedule ?? DEFAULT_RECURRING),
                          interval,
                        },
                        isActive: true,
                      },
                    })
                  }
                />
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
});
