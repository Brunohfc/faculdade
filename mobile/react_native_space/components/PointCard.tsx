import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Badge } from './Badge';
import type { PontoColeta } from '../types';

interface PointCardProps {
  point: PontoColeta;
  onPress: () => void;
}

export function PointCard({ point, onPress }: PointCardProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Ponto de coleta ${point?.nome ?? ''}`}
    >
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons
          name="map-marker"
          size={28}
          color={Colors.secondary}
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {point?.nome ?? ''}
        </Text>
        <Text style={styles.address} numberOfLines={2}>
          {point?.endereco ?? ''}
        </Text>
        <View style={styles.badges}>
          {(point?.tiposAceitos ?? []).slice(0, 3).map((tipo, index) => (
            <Badge key={`${tipo}-${index}`} label={tipo} />
          ))}
          {(point?.tiposAceitos?.length ?? 0) > 3 && (
            <Badge
              label={`+${(point?.tiposAceitos?.length ?? 0) - 3}`}
            />
          )}
        </View>
      </View>
      <MaterialCommunityIcons
        name="chevron-right"
        size={24}
        color={Colors.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  pressed: { opacity: 0.9, transform: [{ scale: 0.98 }] },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.backgroundLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: { flex: 1, marginRight: 8 },
  name: { fontSize: 16, fontWeight: '600', color: Colors.text },
  address: { fontSize: 14, color: Colors.textSecondary, marginTop: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 },
});
