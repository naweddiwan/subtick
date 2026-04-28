import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '@/theme/colors';

export function AppBackground() {
  return (
    <LinearGradient
      colors={[Colors.background.top, Colors.background.mid, Colors.background.bottom]}
      locations={[0, 0.55, 1]}
      style={StyleSheet.absoluteFillObject}
      pointerEvents="none"
    />
  );
}
