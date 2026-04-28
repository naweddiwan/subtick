import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';

import { AppBackground } from '@/components/AppBackground';
import { FormField } from '@/components/FormField';
import { useTasks } from '@/store/useTasks';
import { Colors } from '@/theme/colors';

export default function EditTaskScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const task = useTasks((s) => s.tasks.find((t) => t.id === params.id));
  const editTask = useTasks((s) => s.editTask);
  const deleteTask = useTasks((s) => s.deleteTask);

  const [title, setTitle] = React.useState(task?.title ?? '');
  const [hasDue, setHasDue] = React.useState(!!task?.dueDate);
  const [dueDate, setDueDate] = React.useState(
    new Date(task?.dueDate ?? Date.now() + 3600 * 1000)
  );

  if (!task) {
    return (
      <View style={styles.container}>
        <AppBackground />
      </View>
    );
  }

  const save = () => {
    if (title.trim().length === 0) return;
    editTask(task.id, {
      title: title.trim(),
      dueDate: hasDue ? dueDate.getTime() : undefined,
    });
    router.back();
  };

  const confirmDelete = () => {
    Alert.alert('Delete task?', 'This also removes all subtasks.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteTask(task.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <FormField label="Title">
          <TextInput
            value={title}
            onChangeText={setTitle}
            style={styles.titleInput}
            placeholderTextColor={Colors.text.tertiary}
          />
        </FormField>
        <FormField label="Due date">
          <View style={styles.row}>
            <Text style={styles.rowLabel}>
              {hasDue ? 'On' : 'No due date'}
            </Text>
            <Switch
              value={hasDue}
              onValueChange={setHasDue}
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
              onChange={(_, d) => d && setDueDate(d)}
              style={styles.picker}
            />
          ) : null}
        </FormField>

        <Pressable onPress={save} style={{ marginTop: 16 }}>
          <LinearGradient
            colors={[Colors.accent.start, Colors.accent.end]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.submit}
          >
            <Text style={styles.submitText}>Save</Text>
          </LinearGradient>
        </Pressable>

        <Pressable onPress={confirmDelete} style={styles.deleteBtn}>
          <Text style={styles.deleteText}>Delete Task</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, gap: 16 },
  titleInput: {
    color: Colors.text.primary,
    fontSize: 18,
    fontWeight: '600',
    padding: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: { color: Colors.text.secondary, fontSize: 15 },
  picker: { marginTop: 12, alignSelf: 'flex-start' },
  submit: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteBtn: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteText: {
    color: Colors.destructive,
    fontSize: 15,
    fontWeight: '600',
  },
});
