import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  RefreshControl,
  Platform,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { fetchPontos, fetchTiposEletronicos } from '../../services/api';
import type { PontoColeta, TipoEletronico } from '../../types';
import { PointCard } from '../../components/PointCard';
import { FilterChips } from '../../components/FilterChips';
import { LoadingView } from '../../components/LoadingView';
import { EmptyState } from '../../components/EmptyState';

export default function ListScreen() {
  const [pontos, setPontos] = useState<PontoColeta[]>([]);
  const [tipos, setTipos] = useState<TipoEletronico[]>([]);
  const [search, setSearch] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  async function loadData() {
    setLoading(true);
    try {
      const [pontosData, tiposData] = await Promise.all([
        fetchPontos(),
        fetchTiposEletronicos(),
      ]);
      setPontos(pontosData ?? []);
      setTipos(tiposData ?? []);
    } catch {}
    setLoading(false);
  }

  async function handleRefresh() {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }

  function toggleFilter(item: string) {
    setSelectedFilters((prev) => {
      if ((prev ?? []).includes(item)) {
        return (prev ?? []).filter((f) => f !== item);
      }
      return [...(prev ?? []), item];
    });
  }

  const searchLower = (search ?? '').toLowerCase();
  const filtered = (pontos ?? []).filter((p) => {
    const matchesSearch =
      !searchLower ||
      (p?.nome ?? '').toLowerCase().includes(searchLower) ||
      (p?.endereco ?? '').toLowerCase().includes(searchLower);
    const matchesFilter =
      (selectedFilters?.length ?? 0) === 0 ||
      (selectedFilters ?? []).some((f) =>
        (p?.tiposAceitos ?? []).includes(f),
      );
    return matchesSearch && matchesFilter;
  });

  const tipoNames = (tipos ?? []).map((t) => t?.nome ?? '');

  if (loading && (pontos?.length ?? 0) === 0) {
    return <LoadingView message="Carregando pontos..." />;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pontos de Coleta</Text>
      </View>
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons
          name="magnify"
          size={20}
          color={Colors.textSecondary}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome ou endereço..."
          placeholderTextColor={Colors.textSecondary}
          value={search}
          onChangeText={setSearch}
          accessibilityLabel="Buscar pontos de coleta"
        />
        {(search?.length ?? 0) > 0 && (
          <Pressable onPress={() => setSearch('')} hitSlop={8}>
            <MaterialCommunityIcons
              name="close"
              size={18}
              color={Colors.textSecondary}
            />
          </Pressable>
        )}
      </View>
      {tipoNames.length > 0 && (
        <FilterChips
          items={tipoNames}
          selected={selectedFilters}
          onToggle={toggleFilter}
          style={{ marginVertical: 8 }}
        />
      )}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item?.id ?? String(Math.random())}
        renderItem={({ item }) => (
          <PointCard
            point={item}
            onPress={() => router.push(`/point/${item?.id}`)}
          />
        )}
        contentContainerStyle={{ paddingVertical: 8, flexGrow: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.secondary}
            colors={[Colors.secondary]}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="map-marker-off"
            message="Nenhum ponto encontrado"
            subtitle="Tente ajustar os filtros ou a busca"
          />
        }
      />
    </SafeAreaView>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: Colors.text,
  },
});
