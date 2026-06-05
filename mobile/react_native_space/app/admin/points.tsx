import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Redirect, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../contexts/AuthContext';
import { fetchPontos, deletePonto } from '../../services/api';
import type { PontoColeta } from '../../types';
import { LoadingView } from '../../components/LoadingView';
import { EmptyState } from '../../components/EmptyState';

export default function AdminPointsScreen() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [pontos, setPontos] = useState<PontoColeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useFocusEffect(useCallback(() => { loadPontos(); }, []));

  async function loadPontos() {
    setLoading(true);
    try { const data = await fetchPontos(); setPontos(data ?? []); } catch {}
    setLoading(false);
  }

  async function handleRefresh() { setRefreshing(true); await loadPontos(); setRefreshing(false); }

  function confirmDelete(ponto: PontoColeta) {
    Alert.alert('Excluir Ponto', `Deseja excluir "${ponto?.nome ?? ''}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => doDelete(ponto?.id ?? '') },
    ]);
  }

  async function doDelete(id: string) {
    setDeletingId(id);
    try { await deletePonto(id); setPontos(prev => (prev ?? []).filter(p => p?.id !== id)); } catch { Alert.alert('Erro', 'Erro ao excluir ponto'); }
    setDeletingId(null);
  }

  if (!authLoading && !isAuthenticated) return <Redirect href="/admin/login" />;
  if (loading && (pontos?.length ?? 0) === 0) return <LoadingView message="Carregando pontos..." />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}><MaterialCommunityIcons name="arrow-left" size={24} color={Colors.white} /></Pressable>
        <Text style={styles.headerTitle}>Pontos de Coleta</Text>
        <View style={{ width: 24 }} />
      </View>
      <FlatList
        data={pontos}
        keyExtractor={(item) => item?.id ?? String(Math.random())}
        contentContainerStyle={{ padding: 16, paddingBottom: 80, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.secondary} colors={[Colors.secondary]} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardName}>{item?.nome ?? ''}</Text>
              <Text style={styles.cardAddress}>{item?.endereco ?? ''}</Text>
              <View style={[styles.statusBadge, { backgroundColor: item?.ativo ? Colors.accent : Colors.danger }]}>
                <Text style={styles.statusText}>{item?.ativo ? 'Ativo' : 'Inativo'}</Text>
              </View>
            </View>
            <View style={{ justifyContent: 'center', gap: 12, marginLeft: 8 }}>
              <Pressable style={styles.editButton} onPress={() => router.push(`/admin/point-form?pointId=${item?.id}`)}>
                <MaterialCommunityIcons name="pencil" size={20} color={Colors.secondary} />
              </Pressable>
              <Pressable style={styles.deleteButton} onPress={() => confirmDelete(item)} disabled={deletingId === item?.id}>
                {deletingId === item?.id ? <ActivityIndicator size="small" color={Colors.danger} /> : <MaterialCommunityIcons name="delete" size={20} color={Colors.danger} />}
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={<EmptyState icon="map-marker-plus" message="Nenhum ponto cadastrado" subtitle="Toque no + para adicionar" />}
      />
      <Pressable style={styles.fab} onPress={() => router.push('/admin/point-form')} accessibilityLabel="Adicionar novo ponto">
        <MaterialCommunityIcons name="plus" size={28} color={Colors.white} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: Colors.white },
  card: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: 12, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  cardName: { fontSize: 16, fontWeight: '600', color: Colors.text },
  cardAddress: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12, alignSelf: 'flex-start', marginTop: 6 },
  statusText: { fontSize: 11, fontWeight: '600', color: Colors.white },
  editButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.backgroundLight, justifyContent: 'center', alignItems: 'center' },
  deleteButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFEBEE', justifyContent: 'center', alignItems: 'center' },
  fab: { position: 'absolute', bottom: 24, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: Colors.secondary, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.3, shadowRadius: 6, elevation: 6 },
});
