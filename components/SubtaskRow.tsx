import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { Checkbox } from '@/components/Checkbox';
import { Celebration } from '@/components/Celebration';
import { cancelReminders } from '@/lib/reminders';
import { syncSubtaskReminder } from '@/lib/syncReminder';
import { useTasks, type Subtask } from '@/store/useTasks';
import { Colors } from '@/theme/colors';

interface Props {
  taskId: string;
  subtask: Subtask;
}

export function SubtaskRow({ taskId, subtask }: Props) {
  const [celebrate, setCelebrate] = React.useState(0);
  const wasCompleteRef = React.useRef(subtask.isComplete);
  const toggle = useTasks((s) => s.toggleSubtaskComplete);
  const remove = useTasks((s) => s.deleteSubtask);

  React.useEffect(() => {
    if (subtask.isComplete && !wasCompleteRef.current) {
      setCelebrate((c) => c + 1);
    }
    wasCompleteRef.current = subtask.isComplete;
  }, [subtask.isComplete]);

  const onCheckPress = () => {
    Haptics.impactAsync(
      subtask.isComplete
        ? Haptics.ImpactFeedbackStyle.Light
        : Haptics.ImpactFeedbackStyle.Medium
    );
    toggle(taskId, subtask.id);
    if (!subtask.isComplete) {
      cancelReminders(subtask.reminder?.notificationIds);
    } else {
      syncSubtaskReminder(taskId, subtask.id);
    }
  };

  const onBodyPress = () => {
    Haptics.selectionAsync();
    router.push({
      pathname: '/edit-subtask',
      params: { taskId, id: subtask.id },
    });
  };

  const onLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(subtask.title, undefined, [
      {
        text: 'Edit',
        onPress: () =>
          router.push({
            pathname: '/edit-subtask',
            params: { taskId, id: subtask.id },
          }),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          cancelReminders(subtask.reminder?.notificationIds);
          remove(taskId, subtask.id);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(120)}
      style={styles.row}
    >
      <Pressable onPress={onCheckPress} hitSlop={8}>
        <Checkbox checked={subtask.isComplete} size={22} />
      </Pressable>
      <Pressable
        onPress={onBodyPress}
        onLongPress={onLongPress}
        delayLongPress={300}
        style={styles.body}
      >
        <Text
          style={[styles.title, subtask.isComplete && styles.titleDone]}
          numberOfLines={2}
        >
          {subtask.title}
        </Text>
        {subtask.details ? (
          <Text style={styles.details} numberOfLines={1}>
            {subtask.details}
          </Text>
        ) : null}
        {subtask.dueDate || subtask.reminder ? (
          <View style={styles.metaRow}>
            {subtask.dueDate ? (
              <View style={styles.metaPill}>
                <Ionicons
                  name="calendar-outline"
                  size={11}
                  color={Colors.text.secondary}
                />
                <Text style={styles.metaText}>{formatDue(subtask.dueDate)}</Text>
              </View>
            ) : null}
            {subtask.reminder?.isActive ? (
              <View style={styles.metaPill}>
                <Ionicons
                  name={
                    subtask.reminder.type === 'recurring'
                      ? 'repeat'
                      : subtask.reminder.type === 'location'
                      ? 'location-outline'
                      : 'notifications-outline'
                  }
                  size={11}
                  color={Colors.accentSolid}
                />
                <Text style={[styles.metaText, { color: Colors.accentSolid }]}>
                  {reminderLabel(subtask.reminder)}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </Pressable>
      <Celebration trigger={celebrate} intensity="small" />
    </Animated.View>
  );
}

function formatDue(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString(undefined, {
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function reminderLabel(reminder: NonNullable<Subtask['reminder']>): string {
  if (reminder.type === 'oneTime' && reminder.fireAt) {
    return formatDue(reminder.fireAt);
  }
  if (reminder.type === 'recurring' && reminder.schedule) {
    const { interval, time, monthOfYear, dayOfMonth } = reminder.schedule;
    if (interval === 'yearly' && monthOfYear && dayOfMonth) {
      const m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][monthOfYear - 1];
      return time ? `${m} ${dayOfMonth} · ${time}` : `${m} ${dayOfMonth}`;
    }
    return time ? `${interval} · ${time}` : interval;
  }
  if (reminder.type === 'location') {
    return reminder.trigger === 'onDeparture' ? 'on leaving' : 'on arrival';
  }
  return 'on';
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderColor: 'rgba(255,255,255,0.05)',
    borderWidth: 0.6,
    borderRadius: 14,
  },
  body: { flex: 1 },
  title: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 14,
    fontWeight: '500',
  },
  titleDone: {
    color: Colors.text.tertiary,
    textDecorationLine: 'line-through',
  },
  details: {
    color: Colors.text.tertiary,
    fontSize: 12,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  metaText: {
    color: Colors.text.secondary,
    fontSize: 11,
    fontWeight: '500',
  },
});
