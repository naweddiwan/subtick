import React from 'react';
import {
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
import { router } from 'expo-router';

import { AppBackground } from '@/components/AppBackground';
import { FormField } from '@/components/FormField';
import { useTasks } from '@/store/useTasks';
import { Colors } from '@/theme/colors';

export default function AddTaskScreen() {
  const add = useTasks((s) => s.addTask);
  const [title, setTitle] = React.useState('');
  const [hasDue, setHasDue] = React.useState(false);
  const [dueDate, setDueDate] = React.useState(
    new Date(Date.now() + 3600 * 1000)
  );

  const canSave = title.trim().length > 0;

  const save = () => {
    if (!canSave) return;
    add(title.trim(), hasDue ? dueDate.getTime() : undefined);
    router.back();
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
            placeholder="What needs doing?"
            placeholderTextColor={Colors.text.tertiary}
            style={styles.titleInput}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={save}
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

        <Pressable onPress={save} disabled={!canSave} style={{ marginTop: 16 }}>
          <LinearGradient
            colors={
              canSave
                ? [Colors.accent.start, Colors.accent.end]
                : ['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.1)']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.submit}
          >
            <Text style={styles.submitText}>Add Task</Text>
          </LinearGradient>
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
});
