import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Pressable, Alert, Platform, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Redirect, useFocusEffect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../contexts/AuthContext';
import { fetchTiposEletronicos, createTipoEletronico, deleteTipoEletronico } from '../../services/api';
import type { TipoEletronico } from '../../types';
import { EmptyState } from '../../components/EmptyState';

export default function AdminCategoriesScreen() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [tipos, setTipos] = useState<TipoEletronico[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [nome, setNome] = useState(''); const [descricao, setDescricao] = useState(''); const [icone, setIcone] = useState('');
  const [adding, setAdding] = useState(false); const [error, setError] = useState(''); const [deletingId, setDeletingId] = useState<string | null>(null);

  useFocusEffect(useCallback(() => { loadTipos(); }, []));
  async function loadTipos() { setLoading(true); try { const d = await fetchTiposEletronicos(); setTipos(d ?? []); } catch {} setLoading(false); }
  async function handleRefresh() { setRefreshing(true); await loadTipos(); setRefreshing(false); }
  async function handleAdd() {
    if (!(nome?.trim())) { setError('Nome é obrigatório'); return; }
    setError(''); setAdding(true);
    try { const n = await createTipoEletronico({ nome: nome.trim(), descricao: descricao.trim(), icone: icone.trim() }); setTipos(prev => [...(prev ?? []), n]); setNome(''); setDescricao(''); setIcone(''); }
    catch (err: unknown) { setError((err as any)?.response?.data?.erro ?? 'Erro ao criar tipo'); }
    setAdding(false);
  }
  function confirmDelete(t: TipoEletronico) {
    Alert.alert('Excluir Tipo', `Excluir "${t?.nome ?? ''}"?`, [{ text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: () => doDelete(t?.id ?? '') }]);
  }
  async function doDelete(id: string) { setDeletingId(id); try { await deleteTipoEletronico(id); setTipos(prev => (prev ?? []).filter(t => t?.id !== id)); } catch { Alert.alert('Erro', 'Erro ao excluir tipo'); } setDeletingId(null); }

  if (!authLoading && !isAuthenticated) return <Redirect href="/admin/login" />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}><MaterialCommunityIcons name="arrow-left" size={24} color={Colors.white} /></Pressable>
        <Text style={styles.headerTitle}>Tipos de Eletrônicos</Text>
        <View style={{ width: 24 }} />
      </View>
      <View style={styles.addSection}>
        <Text style={styles.addTitle}>Adicionar Tipo</Text>
        <TextInput style={styles.addInput} placeholder="Nome *" placeholderTextColor={Colors.textSecondary} value={nome} onChangeText={setNome} />
        <TextInput style={styles.addInput} placeholder="Descrição" placeholderTextColor={Colors.textSecondary} value={descricao} onChangeText={setDescricao} />
        <TextInput style={styles.addInput} placeholder="Ícone (nome do ícone)" placeholderTextColor={Colors.textSecondary} value={icone} onChangeText={setIcone} />
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <Pressable style={[styles.addButton, adding && { opacity: 0.7 }]} onPress={handleAdd} disabled={adding}>
          {adding ? <ActivityIndicator color={Colors.white} size="small" /> : <Text style={styles.addButtonText}>Adicionar</Text>}
        </Pressable>
      </View>
      <FlatList
        data={tipos}
        keyExtractor={(item) => item?.id ?? String(Math.random())}
        contentContainerStyle={{ padding: 16, flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.secondary} colors={[Colors.secondary]} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardIcon}><MaterialCommunityIcons name={(item?.icone as keyof typeof MaterialCommunityIcons.glyphMap) ?? 'cellphone'} size={24} color={Colors.secondary} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardName}>{item?.nome ?? ''}</Text>
              <Text style={styles.cardDesc}>{item?.descricao ?? ''}</Text>
            </View>
            <Pressable style={styles.deleteButton} onPress={() => confirmDelete(item)} disabled={deletingId === item?.id}>
              {deletingId === item?.id ? <ActivityIndicator size="small" color={Colors.danger} /> : <MaterialCommunityIcons name="delete" size={20} color={Colors.danger} />}
            </Pressable>
          </View>
        )}
        ListEmptyComponent={loading ? <ActivityIndicator size="large" color={Colors.secondary} style={{ marginTop: 40 }} /> : <EmptyState icon="shape-plus" message="Nenhum tipo cadastrado" subtitle="Adicione um novo tipo acima" />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: Colors.white },
  addSection: { backgroundColor: Colors.white, margin: 16, marginBottom: 0, padding: 16, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  addTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 12 },
  addInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: Platform.OS === 'ios' ? 10 : 8, fontSize: 15, color: Colors.text, marginBottom: 8 },
  errorText: { fontSize: 13, color: Colors.danger, marginBottom: 8 },
  addButton: { backgroundColor: Colors.secondary, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  addButtonText: { fontSize: 15, fontWeight: '700', color: Colors.white },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.white, borderRadius: 12, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  cardIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.backgroundLight, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardName: { fontSize: 15, fontWeight: '700', color: Colors.text },
  cardDesc: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  deleteButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FFEBEE', justifyContent: 'center', alignItems: 'center' },
});
