import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Colors } from '../../constants/colors';
import { DEFAULT_LOCATION, RADIUS_OPTIONS } from '../../constants/config';
import {
  fetchPontos,
  fetchPontosProximos,
  fetchTiposEletronicos,
} from '../../services/api';
import { useSettings } from '../../contexts/SettingsContext';
import type { PontoColeta, TipoEletronico } from '../../types';
import { FilterChips } from '../../components/FilterChips';
import { LoadingView } from '../../components/LoadingView';
import { EmptyState } from '../../components/EmptyState';
import { Badge } from '../../components/Badge';

/* Conditionally import MapView for native only */
let MapViewComponent: React.ComponentType<any> | null = null;
let MarkerComponent: React.ComponentType<any> | null = null;
let CalloutComponent: React.ComponentType<any> | null = null;

if (Platform.OS !== 'web') {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Maps = require('react-native-maps');
    MapViewComponent = Maps.default;
    MarkerComponent = Maps.Marker;
    CalloutComponent = Maps.Callout;
  } catch {}
}

export default function MapScreen() {
  const { radiusKm } = useSettings();
  const [pontos, setPontos] = useState<PontoColeta[]>([]);
  const [tipos, setTipos] = useState<TipoEletronico[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [radiusIndex, setRadiusIndex] = useState(() => {
    const idx = RADIUS_OPTIONS.indexOf(radiusKm as (typeof RADIUS_OPTIONS)[number]);
    return idx >= 0 ? idx : 1;
  });
  const mapRef = useRef<any>(null);

  const currentRadius = RADIUS_OPTIONS[radiusIndex] ?? 5;

  useEffect(() => {
    loadTipos();
    requestLocationAndFetch();
  }, []);

  useEffect(() => {
    if (userLocation) {
      fetchNearby(userLocation.latitude, userLocation.longitude, currentRadius);
    }
  }, [currentRadius]);

  async function loadTipos() {
    try {
      const data = await fetchTiposEletronicos();
      setTipos(data ?? []);
    } catch {}
  }

  async function requestLocationAndFetch() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        const coords = {
          latitude: loc?.coords?.latitude ?? DEFAULT_LOCATION.latitude,
          longitude: loc?.coords?.longitude ?? DEFAULT_LOCATION.longitude,
        };
        setUserLocation(coords);
        await fetchNearby(coords.latitude, coords.longitude, currentRadius);
      } else {
        await fetchAll();
      }
    } catch {
      await fetchAll();
    }
  }

  async function fetchNearby(lat: number, lng: number, raio: number) {
    setLoading(true);
    try {
      const data = await fetchPontosProximos(lat, lng, raio);
      setPontos(data ?? []);
    } catch {
      await fetchAll();
      return;
    }
    setLoading(false);
  }

  async function fetchAll() {
    setLoading(true);
    try {
      const data = await fetchPontos();
      setPontos(data ?? []);
    } catch {}
    setLoading(false);
  }

  function handleMyLocation() {
    requestLocationAndFetch();
    if (mapRef?.current && userLocation) {
      mapRef.current.animateToRegion?.({
        ...userLocation,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }, 500);
    }
  }

  function cycleRadius() {
    setRadiusIndex((prev) => (prev + 1) % RADIUS_OPTIONS.length);
  }

  function toggleFilter(item: string) {
    setSelectedFilters((prev) => {
      if ((prev ?? []).includes(item)) {
        return (prev ?? []).filter((f) => f !== item);
      }
      return [...(prev ?? []), item];
    });
  }

  const filteredPontos = (pontos ?? []).filter((p) => {
    if ((selectedFilters?.length ?? 0) === 0) return true;
    return (selectedFilters ?? []).some((f) =>
      (p?.tiposAceitos ?? []).includes(f),
    );
  });

  const mapCenter = userLocation ?? DEFAULT_LOCATION;
  const tipoNames = (tipos ?? []).map((t) => t?.nome ?? '');

  if (loading && (pontos?.length ?? 0) === 0) {
    return <LoadingView message="Carregando pontos de coleta..." />;
  }

  /* ---------- WEB FALLBACK ---------- */
  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mapa de Coleta</Text>
        </View>
        <View style={styles.webBanner}>
          <MaterialCommunityIcons name="map" size={22} color={Colors.secondary} />
          <Text style={styles.webBannerText}>
            Visualize o mapa interativo no aplicativo móvel
          </Text>
        </View>
        {tipoNames.length > 0 && (
          <FilterChips
            items={tipoNames}
            selected={selectedFilters}
            onToggle={toggleFilter}
            style={{ marginVertical: 8 }}
          />
        )}
        <Text style={styles.countText}>
          Raio: {currentRadius} km • {filteredPontos.length} pontos
        </Text>
        <FlatList
          data={filteredPontos}
          keyExtractor={(item) => item?.id ?? String(Math.random())}
          contentContainerStyle={{ paddingBottom: 16 }}
          renderItem={({ item }) => (
            <Pressable
              style={styles.webCard}
              onPress={() => router.push(`/point/${item?.id}`)}
            >
              <View style={styles.webCardRow}>
                <MaterialCommunityIcons
                  name="map-marker"
                  size={24}
                  color={Colors.secondary}
                />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.webCardName}>{item?.nome ?? ''}</Text>
                  <Text style={styles.webCardAddr}>{item?.endereco ?? ''}</Text>
                </View>
              </View>
              <View style={styles.webCardBadges}>
                {(item?.tiposAceitos ?? []).map((tipo, idx) => (
                  <Badge key={`${tipo}-${idx}`} label={tipo} />
                ))}
              </View>
            </Pressable>
          )}
          ListEmptyComponent={
            <EmptyState icon="map-marker-off" message="Nenhum ponto encontrado" />
          }
        />
      </SafeAreaView>
    );
  }

  /* ---------- NATIVE MAP ---------- */
  return (
    <View style={styles.container}>
      {MapViewComponent && (
        <MapViewComponent
          ref={mapRef}
          style={StyleSheet.absoluteFillObject}
          initialRegion={{
            latitude: mapCenter.latitude,
            longitude: mapCenter.longitude,
            latitudeDelta: 0.1,
            longitudeDelta: 0.1,
          }}
          showsUserLocation
          showsMyLocationButton={false}
        >
          {(filteredPontos ?? []).map((ponto) =>
            MarkerComponent ? (
              <MarkerComponent
                key={ponto?.id}
                coordinate={{
                  latitude: ponto?.latitude ?? 0,
                  longitude: ponto?.longitude ?? 0,
                }}
                pinColor={Colors.secondary}
              >
                {CalloutComponent && (
                  <CalloutComponent
                    onPress={() => router.push(`/point/${ponto?.id}`)}
                  >
                    <View style={styles.callout}>
                      <Text style={styles.calloutTitle}>
                        {ponto?.nome ?? ''}
                      </Text>
                      <View style={styles.calloutBadges}>
                        {(ponto?.tiposAceitos ?? [])
                          .slice(0, 3)
                          .map((tipo, idx) => (
                            <Text key={`${tipo}-${idx}`} style={styles.calloutBadge}>
                              {tipo}
                            </Text>
                          ))}
                      </View>
                      <Text style={styles.calloutAction}>
                        Toque para ver detalhes
                      </Text>
                    </View>
                  </CalloutComponent>
                )}
              </MarkerComponent>
            ) : null,
          )}
        </MapViewComponent>
      )}

      {/* Floating radius pill */}
      <SafeAreaView edges={['top']} style={styles.floatingTop}>
        <Pressable style={styles.radiusPill} onPress={cycleRadius}>
          <MaterialCommunityIcons
            name="radius-outline"
            size={18}
            color={Colors.primary}
          />
          <Text style={styles.radiusPillText}>Raio: {currentRadius} km</Text>
        </Pressable>
      </SafeAreaView>

      {/* Filter chips */}
      {tipoNames.length > 0 && (
        <View style={styles.floatingFilters}>
          <FilterChips
            items={tipoNames}
            selected={selectedFilters}
            onToggle={toggleFilter}
          />
        </View>
      )}

      {/* My Location FAB */}
      <Pressable
        style={styles.locationFab}
        onPress={handleMyLocation}
        accessibilityLabel="Minha localização"
      >
        <MaterialCommunityIcons
          name="crosshairs-gps"
          size={24}
          color={Colors.white}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.white },
  webBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundLight,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  webBannerText: { fontSize: 14, color: Colors.primary, fontWeight: '500' },
  countText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 8,
  },
  webCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  webCardRow: { flexDirection: 'row', alignItems: 'center' },
  webCardName: { fontSize: 16, fontWeight: '600', color: Colors.text },
  webCardAddr: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  webCardBadges: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  floatingTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  radiusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 8,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  radiusPillText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  floatingFilters: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 80,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  locationFab: {
    position: 'absolute',
    bottom: 24,
    right: 16,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  callout: { width: 200, padding: 8 },
  calloutTitle: { fontSize: 14, fontWeight: '700', color: Colors.text },
  calloutBadges: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  calloutBadge: {
    fontSize: 11,
    color: Colors.primary,
    backgroundColor: Colors.backgroundLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 4,
    marginBottom: 2,
    overflow: 'hidden',
  },
  calloutAction: {
    fontSize: 11,
    color: Colors.secondary,
    marginTop: 4,
    fontWeight: '500',
  },
});
