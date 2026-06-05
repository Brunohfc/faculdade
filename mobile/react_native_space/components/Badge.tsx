import React from 'react';
import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Colors } from '../constants/colors';

interface BadgeProps {
  label: string;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, active = false, style }: BadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        active ? styles.active : styles.inactive,
        style,
      ]}
    >
      <Text
        style={[styles.text, active ? styles.activeText : styles.inactiveText]}
      >
        {label ?? ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    marginRight: 6,
    marginBottom: 4,
  },
  inactive: { backgroundColor: Colors.backgroundLight },
  active: { backgroundColor: Colors.secondary },
  text: { fontSize: 12, fontWeight: '600' },
  inactiveText: { color: Colors.primary },
  activeText: { color: Colors.white },
});
