import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { Celebration } from '@/components/Celebration';
import { Checkbox } from '@/components/Checkbox';
import { SubtaskRow } from '@/components/SubtaskRow';
import { cancelReminders } from '@/lib/reminders';
import { useTasks, type Task } from '@/store/useTasks';
import { Colors } from '@/theme/colors';

interface Props {
  task: Task;
}

export function TaskRow({ task }: Props) {
  const [expanded, setExpanded] = React.useState(false);
  const [celebrate, setCelebrate] = React.useState(0);
  const wasCompleteRef = React.useRef(!!task.completedAt);
  const toggleTask = useTasks((s) => s.toggleTaskComplete);
  const deleteTask = useTasks((s) => s.deleteTask);

  const isComplete = !!task.completedAt;
  const hasSubs = task.subtasks.length > 0;
  const doneSubs = task.subtasks.filter((s) => s.isComplete).length;

  React.useEffect(() => {
    if (isComplete && !wasCompleteRef.current) {
      setCelebrate((c) => c + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    wasCompleteRef.current = isComplete;
  }, [isComplete]);

  const chevronRotation = useSharedValue(0);
  React.useEffect(() => {
    chevronRotation.value = withTiming(expanded ? 180 : 0, {
      duration: 200,
      easing: Easing.out(Easing.cubic),
    });
  }, [expanded, chevronRotation]);
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${chevronRotation.value}deg` }],
  }));

  const onCheckPress = () => {
    if (hasSubs) {
      Haptics.selectionAsync();
      return;
    }
    Haptics.impactAsync(
      isComplete
        ? Haptics.ImpactFeedbackStyle.Light
        : Haptics.ImpactFeedbackStyle.Medium
    );
    toggleTask(task.id);
  };

  const onRowPress = () => {
    Haptics.selectionAsync();
    setExpanded((e) => !e);
  };

  const onLongPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(task.title, undefined, [
      {
        text: 'Edit',
        onPress: () =>
          router.push({ pathname: '/edit-task', params: { id: task.id } }),
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          for (const sub of task.subtasks) {
            cancelReminders(sub.reminder?.notificationIds);
          }
          deleteTask(task.id);
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const onAddSubtask = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/add-subtask', params: { taskId: task.id } });
  };

  const orderedSubtasks = React.useMemo(
    () => [...task.subtasks].sort((a, b) => a.createdAt - b.createdAt),
    [task.subtasks]
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Pressable onPress={onCheckPress} hitSlop={10}>
          <Checkbox checked={isComplete} size={26} />
        </Pressable>
        <Pressable
          onPress={onRowPress}
          onLongPress={onLongPress}
          delayLongPress={300}
          style={styles.headerBody}
        >
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.title, isComplete && styles.titleDone]}
              numberOfLines={2}
            >
              {task.title}
            </Text>
            {task.dueDate ? (
              <Text style={styles.due}>{formatDue(task.dueDate)}</Text>
            ) : null}
          </View>
          <View style={styles.headerRight}>
            {hasSubs ? (
              <View style={styles.progressPill}>
                <Text style={styles.progressText}>
                  {doneSubs}/{task.subtasks.length}
                </Text>
              </View>
            ) : null}
            <Animated.View style={chevronStyle}>
              <Ionicons
                name="chevron-down"
                size={16}
                color={Colors.text.secondary}
              />
            </Animated.View>
          </View>
        </Pressable>
      </View>

      {expanded ? (
        <Animated.View
          entering={FadeIn.duration(220)}
          exiting={FadeOut.duration(160)}
          style={styles.subSection}
        >
          {orderedSubtasks.map((sub) => (
            <SubtaskRow key={sub.id} taskId={task.id} subtask={sub} />
          ))}
          <Pressable onPress={onAddSubtask} style={styles.addSub}>
            <Ionicons name="add-circle" size={16} color={Colors.accentSolid} />
            <Text style={styles.addSubText}>Add subtask</Text>
          </Pressable>
        </Animated.View>
      ) : null}

      <Celebration trigger={celebrate} intensity="large" />
    </View>
  );
}

function formatDue(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card.fill,
    borderColor: Colors.card.stroke,
    borderWidth: 0.8,
    borderRadius: 18,
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    color: Colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  titleDone: {
    color: Colors.text.secondary,
    textDecorationLine: 'line-through',
  },
  due: {
    color: Colors.text.tertiary,
    fontSize: 11,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 999,
  },
  progressText: {
    color: Colors.text.secondary,
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  subSection: {
    marginTop: 14,
    gap: 8,
  },
  addSub: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderColor: Colors.accentSolid,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignSelf: 'flex-start',
  },
  addSubText: {
    color: Colors.accentSolid,
    fontSize: 13,
    fontWeight: '600',
  },
});
