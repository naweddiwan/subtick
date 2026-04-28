import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Colors } from '@/theme/colors';

interface Props {
  label: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

export function FormField({ label, children, style }: Props) {
  return (
    <View style={style}>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: Colors.text.tertiary,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  content: {
    padding: 14,
    backgroundColor: Colors.card.fill,
    borderColor: Colors.card.stroke,
    borderWidth: 0.8,
    borderRadius: 14,
  },
});
