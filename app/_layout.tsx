import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { Colors } from '@/theme/colors';

const modalOptions = {
  presentation: 'modal' as const,
  headerShown: true,
  headerStyle: { backgroundColor: Colors.background.mid },
  headerTintColor: Colors.text.primary,
  headerTitleStyle: { color: Colors.text.primary, fontWeight: '600' as const },
  contentStyle: { backgroundColor: Colors.background.top },
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: Colors.background.top },
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen
            name="add-task"
            options={{ ...modalOptions, title: 'New Task' }}
          />
          <Stack.Screen
            name="edit-task"
            options={{ ...modalOptions, title: 'Edit Task' }}
          />
          <Stack.Screen
            name="add-subtask"
            options={{ ...modalOptions, title: 'New Subtask' }}
          />
          <Stack.Screen
            name="edit-subtask"
            options={{ ...modalOptions, title: 'Edit Subtask' }}
          />
        </Stack>
        <StatusBar style="light" />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
