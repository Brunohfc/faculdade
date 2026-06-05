import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { Colors } from '../../constants/colors';
import { fetchPontoById } from '../../services/api';
import type { PontoColeta } from '../../types';
import { Badge } from '../../components/Badge';
import { LoadingView } from '../../components/LoadingView';

let MapViewComponent: React.ComponentType<any> | null = null;
let MarkerComponent: React.ComponentType<any> | null = null;
if (Platform.OS !== 'web') {
  try {
    const Maps = require('react-native-maps');
    MapViewComponent = Maps.default;
    MarkerComponent = Maps.Marker;
  } catch {}
}

export default function PointDetailScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const [ponto, setPonto] = useState<PontoColeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) loadPoint();
  }, [id]);

  async function loadPoint() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchPontoById(id);
      setPonto(data ?? null);
    } catch {
      setError('Erro ao carregar detalhes do ponto');
    }
    setLoading(false);
  }

  function openMaps() {
    const lat = ponto?.latitude ?? 0;
    const lng = ponto?.longitude ?? 0;
    const label = encodeURIComponent(ponto?.nome ?? 'Ponto de Coleta');
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    });
    if (url) Linking.openURL(url).catch(() => {});
  }

  function openPhone() {
    const tel = ponto?.telefone ?? '';
    if (tel) {
      Linking.openURL(`tel:${tel}`).catch(() => {});
    }
  }

  if (loading) return <LoadingView message="Carregando..." />;

  if (error || !ponto) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <MaterialCommunityIcons
          name="alert-circle"
          size={48}
          color={Colors.danger}
        />
        <Text style={styles.errorText}>
          {error || 'Ponto não encontrado'}
        </Text>
        <Pressable style={styles.retryButton} onPress={loadPoint}>
          <Text style={styles.retryText}>Tentar novamente</Text>
        </Pressable>
        <Pressable onPress={() => router.back()} style={{ marginTop: 12 }}>
          <Text style={styles.backLinkText}>Voltar</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            accessibilityLabel="Voltar"
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={24}
              color={Colors.white}
            />
          </Pressable>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {ponto?.nome ?? ''}
          </Text>
          <View style={{ width: 24 }} />
        </View>
      </SafeAreaView>

      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Mini map */}
        {Platform.OS !== 'web' && MapViewComponent ? (
          <MapViewComponent
            style={styles.miniMap}
            initialRegion={{
              latitude: ponto?.latitude ?? 0,
              longitude: ponto?.longitude ?? 0,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
          >
            {MarkerComponent && (
              <MarkerComponent
                coordinate={{
                  latitude: ponto?.latitude ?? 0,
                  longitude: ponto?.longitude ?? 0,
                }}
                pinColor={Colors.secondary}
              />
            )}
          </MapViewComponent>
        ) : (
          <View style={styles.miniMapPlaceholder}>
            <MaterialCommunityIcons
              name="map-marker"
              size={48}
              color={Colors.secondary}
            />
            <Text style={styles.miniMapPlaceholderText}>
              {ponto?.latitude?.toFixed?.(4) ?? '0'},{' '}
              {ponto?.longitude?.toFixed?.(4) ?? '0'}
            </Text>
          </View>
        )}

        {/* Details card */}
        <View style={styles.detailsCard}>
          <Text style={styles.pointName}>{ponto?.nome ?? ''}</Text>

          <View style={styles.infoRow}>
            <MaterialCommunityIcons
              name="map-marker"
              size={20}
              color={Colors.textSecondary}
            />
            <Text style={styles.infoText}>
              {ponto?.endereco ?? 'Endereço não informado'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <MaterialCommunityIcons
              name="clock-outline"
              size={20}
              color={Colors.textSecondary}
            />
            <Text style={styles.infoText}>
              {ponto?.horarioFuncionamento ?? 'Não informado'}
            </Text>
          </View>

          {(ponto?.telefone?.length ?? 0) > 0 && (
            <Pressable style={styles.infoRow} onPress={openPhone}>
              <MaterialCommunityIcons
                name="phone"
                size={20}
                color={Colors.secondary}
              />
              <Text style={[styles.infoText, { color: Colors.secondary }]}>
                {ponto?.telefone}
              </Text>
            </Pressable>
          )}

          <Text style={styles.sectionLabel}>Tipos Aceitos</Text>
          <View style={styles.badgesWrap}>
            {(ponto?.tiposAceitos ?? []).map((tipo, idx) => (
              <Badge key={`${tipo}-${idx}`} label={tipo} />
            ))}
            {(ponto?.tiposAceitos?.length ?? 0) === 0 && (
              <Text style={styles.noBadges}>Nenhum tipo especificado</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <SafeAreaView edges={['bottom']} style={styles.bottomBar}>
        <Pressable
          style={styles.directionsButton}
          onPress={openMaps}
          accessibilityLabel="Como chegar"
        >
          <MaterialCommunityIcons
            name="directions"
            size={20}
            color={Colors.white}
          />
          <Text style={styles.directionsText}>Como Chegar</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerSafe: { backgroundColor: Colors.primary },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
  },
  scroll: { flex: 1 },
  miniMap: { height: 200, width: '100%' },
  miniMapPlaceholder: {
    height: 200,
    backgroundColor: Colors.backgroundLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniMapPlaceholderText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  detailsCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  pointName: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  infoText: { fontSize: 15, color: Colors.textSecondary, flex: 1 },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 10,
  },
  badgesWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  noBadges: { fontSize: 14, color: Colors.textSecondary },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  directionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.secondary,
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  directionsText: { fontSize: 16, fontWeight: '700', color: Colors.white },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: Colors.background,
  },
  errorText: {
    fontSize: 16,
    color: Colors.danger,
    marginTop: 12,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: Colors.secondary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: { color: Colors.white, fontSize: 15, fontWeight: '600' },
  backLinkText: { color: Colors.textSecondary, fontSize: 15 },
});
