import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';

import { AppBackground } from '@/components/AppBackground';
import { TaskRow } from '@/components/TaskRow';
import { sortedTasks as sortTasks, useTasks } from '@/store/useTasks';
import { Colors } from '@/theme/colors';

export default function HomeScreen() {
  const tasks = useTasks((s) => s.tasks);
  const insets = useSafeAreaInsets();
  const sorted = React.useMemo(() => sortTasks(tasks), [tasks]);
  const openCount = sorted.filter((t) => !t.completedAt).length;
  const todayLabel = React.useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    []
  );

  return (
    <View style={styles.container}>
      <AppBackground />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>{todayLabel}</Text>
            <Text style={styles.headerSubtitle}>
              {openCount === 0
                ? 'All clear'
                : openCount === 1
                ? '1 task open'
                : `${openCount} tasks open`}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.selectionAsync();
              router.push('/search');
            }}
            style={styles.searchBtn}
            hitSlop={10}
          >
            <Ionicons name="search" size={20} color={Colors.text.primary} />
          </Pressable>
        </View>
      </View>

      {sorted.length === 0 ? (
        <EmptyState />
      ) : (
        <Animated.FlatList
          data={sorted}
          keyExtractor={(t) => t.id}
          itemLayoutAnimation={LinearTransition.duration(220).easing(
            Easing.out(Easing.cubic)
          )}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 120 },
          ]}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => (
            <Animated.View
              entering={FadeIn.duration(250)}
              exiting={FadeOut.duration(200)}
            >
              <TaskRow task={item} />
            </Animated.View>
          )}
        />
      )}

      <FAB bottom={insets.bottom + 24} />
    </View>
  );
}

function FAB({ bottom }: { bottom: number }) {
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  return (
    <Animated.View style={[styles.fab, { bottom }, style]}>
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push('/add-task');
        }}
        onPressIn={() => {
          scale.value = withSpring(0.9, { damping: 14, stiffness: 400 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 12, stiffness: 300 });
        }}
        style={{ borderRadius: 30 }}
      >
        <LinearGradient
          colors={[Colors.accent.start, Colors.accent.end]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabInner}
        >
          <Ionicons name="add" size={28} color="white" />
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

function EmptyState() {
  return (
    <View style={styles.empty}>
      <Ionicons
        name="checkmark-done-circle"
        size={56}
        color={Colors.accentSolid}
        style={{ opacity: 0.7 }}
      />
      <Text style={styles.emptyTitle}>Nothing here yet</Text>
      <Text style={styles.emptySubtitle}>Tap + to add your first task</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  searchBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card.fill,
    borderColor: Colors.card.stroke,
    borderWidth: 0.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.text.primary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    color: Colors.text.secondary,
    fontSize: 14,
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyTitle: {
    color: Colors.text.primary,
    fontSize: 20,
    fontWeight: '600',
  },
  emptySubtitle: {
    color: Colors.text.secondary,
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    right: 24,
    shadowColor: Colors.accent.start,
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 12,
  },
  fabInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
