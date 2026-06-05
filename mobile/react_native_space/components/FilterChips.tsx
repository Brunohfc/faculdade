import React from 'react';
import {
  ScrollView,
  Pressable,
  Text,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Colors } from '../constants/colors';

interface FilterChipsProps {
  items: string[];
  selected: string[];
  onToggle: (item: string) => void;
  style?: StyleProp<ViewStyle>;
}

export function FilterChips({
  items,
  selected,
  onToggle,
  style,
}: FilterChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.container, style]}
      contentContainerStyle={styles.content}
    >
      {(items ?? []).map((item) => {
        const isActive = (selected ?? []).includes(item);
        return (
          <Pressable
            key={item}
            style={[
              styles.chip,
              isActive ? styles.chipActive : styles.chipInactive,
            ]}
            onPress={() => onToggle?.(item)}
            accessibilityRole="button"
            accessibilityLabel={`Filtro ${item}`}
            accessibilityState={{ selected: isActive }}
          >
            <Text
              style={[
                styles.chipText,
                isActive ? styles.chipTextActive : styles.chipTextInactive,
              ]}
            >
              {item}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { maxHeight: 48 },
  content: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  chipActive: { backgroundColor: Colors.secondary },
  chipInactive: { backgroundColor: Colors.backgroundLight },
  chipText: { fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: Colors.white },
  chipTextInactive: { color: Colors.primary },
});
