import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBackground } from '@/components/AppBackground';
import { searchTasks, type SearchHit } from '@/lib/search';
import { useTasks } from '@/store/useTasks';
import { Colors } from '@/theme/colors';

export default function SearchScreen() {
  const tasks = useTasks((s) => s.tasks);
  const insets = useSafeAreaInsets();
  const [query, setQuery] = React.useState('');
  const hits = React.useMemo(() => searchTasks(tasks, query), [tasks, query]);

  const onPick = (hit: SearchHit) => {
    if (hit.kind === 'task') {
      router.replace({ pathname: '/edit-task', params: { id: hit.task.id } });
    } else {
      router.replace({
        pathname: '/edit-subtask',
        params: { taskId: hit.task.id, id: hit.subtaskId },
      });
    }
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <View style={[styles.searchBar, { paddingTop: insets.top + 4 }]}>
        <View style={styles.inputWrap}>
          <Ionicons
            name="search"
            size={16}
            color={Colors.text.tertiary}
            style={{ marginRight: 8 }}
          />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search tasks, subtasks, notes…"
            placeholderTextColor={Colors.text.tertiary}
            style={styles.input}
            autoFocus
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={10}>
              <Ionicons
                name="close-circle"
                size={18}
                color={Colors.text.tertiary}
              />
            </Pressable>
          ) : null}
        </View>
      </View>

      {query.trim().length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Type to search across everything</Text>
        </View>
      ) : hits.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No matches</Text>
        </View>
      ) : (
        <FlatList
          data={hits}
          keyExtractor={(h, i) =>
            h.kind === 'task'
              ? `t-${h.task.id}-${i}`
              : `s-${h.task.id}-${h.subtaskId}-${i}`
          }
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 16 }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          renderItem={({ item }) => <ResultRow hit={item} onPress={onPick} />}
        />
      )}
    </View>
  );
}

function ResultRow({
  hit,
  onPress,
}: {
  hit: SearchHit;
  onPress: (h: SearchHit) => void;
}) {
  if (hit.kind === 'task') {
    return (
      <Pressable onPress={() => onPress(hit)} style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons
            name="folder-outline"
            size={14}
            color={Colors.accentSolid}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {hit.task.title}
          </Text>
          <Text style={styles.subtitle}>
            Task · {hit.task.subtasks.length} subtask
            {hit.task.subtasks.length === 1 ? '' : 's'}
            {hit.task.completedAt ? ' · done' : ''}
          </Text>
        </View>
      </Pressable>
    );
  }
  const sub = hit.task.subtasks.find((s) => s.id === hit.subtaskId);
  if (!sub) return null;
  return (
    <Pressable onPress={() => onPress(hit)} style={styles.card}>
      <View style={styles.iconCircle}>
        <Ionicons
          name={
            hit.matchedField === 'location'
              ? 'location-outline'
              : hit.matchedField === 'details'
              ? 'document-text-outline'
              : 'checkbox-outline'
          }
          size={14}
          color={Colors.accentSolid}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title} numberOfLines={1}>
          {sub.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          in {hit.task.title}
          {sub.isComplete ? ' · done' : ''}
        </Text>
        {hit.matchedField === 'details' && sub.details ? (
          <Text style={styles.snippet} numberOfLines={1}>
            {sub.details}
          </Text>
        ) : null}
        {hit.matchedField === 'location' && sub.location ? (
          <Text style={styles.snippet} numberOfLines={1}>
            {sub.location.label}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchBar: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card.fill,
    borderColor: Colors.card.stroke,
    borderWidth: 0.8,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    color: Colors.text.primary,
    fontSize: 15,
    padding: 0,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    color: Colors.text.secondary,
    fontSize: 14,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card.fill,
    borderColor: Colors.card.stroke,
    borderWidth: 0.8,
    borderRadius: 14,
    padding: 12,
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(167,139,250,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: Colors.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    color: Colors.text.secondary,
    fontSize: 12,
    marginTop: 2,
  },
  snippet: {
    color: Colors.text.tertiary,
    fontSize: 12,
    marginTop: 2,
    fontStyle: 'italic',
  },
});
