import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';

import { AppBackground } from '@/components/AppBackground';
import { FormField } from '@/components/FormField';
import {
  SubtaskExtrasFields,
  type SubtaskExtrasValue,
} from '@/components/SubtaskExtrasFields';
import { cancelReminders } from '@/lib/reminders';
import { syncSubtaskReminder } from '@/lib/syncReminder';
import { useTasks } from '@/store/useTasks';
import { Colors } from '@/theme/colors';

export default function EditSubtaskScreen() {
  const params = useLocalSearchParams<{ taskId: string; id: string }>();
  const subtask = useTasks((s) =>
    s.tasks
      .find((t) => t.id === params.taskId)
      ?.subtasks.find((st) => st.id === params.id)
  );
  const editSubtask = useTasks((s) => s.editSubtask);
  const deleteSubtask = useTasks((s) => s.deleteSubtask);
  const insets = useSafeAreaInsets();

  const [title, setTitle] = React.useState(subtask?.title ?? '');
  const [details, setDetails] = React.useState(subtask?.details ?? '');
  const [extras, setExtras] = React.useState<SubtaskExtrasValue>({
    dueDate: subtask?.dueDate,
    reminder: subtask?.reminder,
  });

  if (!subtask || !params.taskId) {
    return (
      <View style={styles.container}>
        <AppBackground />
      </View>
    );
  }

  const canSave = title.trim().length > 0;

  const save = () => {
    if (!canSave) return;
    editSubtask(params.taskId, subtask.id, {
      title: title.trim(),
      details: details.trim() || undefined,
      dueDate: extras.dueDate,
      reminder: extras.reminder,
    });
    syncSubtaskReminder(params.taskId, subtask.id);
    router.back();
  };

  const confirmDelete = () => {
    Alert.alert('Delete subtask?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          cancelReminders(subtask.reminder?.notificationIds);
          deleteSubtask(params.taskId, subtask.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <View style={[styles.modalHeader, { paddingTop: insets.top + 10 }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={styles.headerSide}
        >
          <Ionicons name="close" size={22} color={Colors.text.secondary} />
        </Pressable>
        <Text style={styles.modalTitle} numberOfLines={1}>
          Edit Subtask
        </Text>
        <Pressable
          onPress={save}
          hitSlop={10}
          style={[styles.headerSide, styles.headerSaveBtn, { opacity: canSave ? 1 : 0.4 }]}
        >
          <Ionicons name="checkmark" size={20} color={Colors.accentSolid} />
        </Pressable>
      </View>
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

        <FormField label="Notes">
          <TextInput
            value={details}
            onChangeText={setDetails}
            placeholder="Any extra details"
            placeholderTextColor={Colors.text.tertiary}
            style={styles.detailsInput}
            multiline
          />
        </FormField>

        <SubtaskExtrasFields value={extras} onChange={setExtras} />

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
          <Text style={styles.deleteText}>Delete Subtask</Text>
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
  detailsInput: {
    color: Colors.text.primary,
    fontSize: 15,
    minHeight: 80,
    padding: 0,
    textAlignVertical: 'top',
  },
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
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    backgroundColor: Colors.background.mid,
    borderBottomColor: 'rgba(255,255,255,0.06)',
    borderBottomWidth: 0.5,
  },
  modalTitle: {
    flex: 1,
    textAlign: 'center',
    color: Colors.text.primary,
    fontSize: 17,
    fontWeight: '600',
  },
  headerSide: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSaveBtn: {
    borderRadius: 18,
    backgroundColor: 'rgba(167,139,250,0.16)',
  },
});
