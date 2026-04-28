import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/theme/colors';

interface Props {
  checked: boolean;
  size?: number;
}

export function Checkbox({ checked, size = 24 }: Props) {
  const progress = useSharedValue(checked ? 1 : 0);

  React.useEffect(() => {
    progress.value = withSpring(checked ? 1 : 0, {
      damping: 12,
      stiffness: 200,
      mass: 0.6,
    });
  }, [checked, progress]);

  const filledStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.6 + 0.4 * progress.value }],
  }));

  const emptyStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
  }));

  const iconStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.6 + 0.4 * progress.value }],
  }));

  const radius = size * 0.28;

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View
        style={[
          StyleSheet.absoluteFillObject,
          styles.empty,
          { borderRadius: radius },
          emptyStyle,
        ]}
      />
      <Animated.View
        style={[StyleSheet.absoluteFillObject, filledStyle]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={[Colors.accent.start, Colors.accent.end]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFillObject, { borderRadius: radius }]}
        />
      </Animated.View>
      <Animated.View
        style={[StyleSheet.absoluteFillObject, styles.center, iconStyle]}
        pointerEvents="none"
      >
        <Ionicons name="checkmark" size={size * 0.62} color="white" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
