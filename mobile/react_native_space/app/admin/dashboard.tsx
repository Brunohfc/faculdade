import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Redirect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../contexts/AuthContext';
import { fetchPontos, fetchTiposEletronicos } from '../../services/api';

export default function AdminDashboardScreen() {
  const { isAuthenticated, username, logout, isLoading } = useAuth();
  const [pontosCount, setPontosCount] = useState(0);
  const [tiposCount, setTiposCount] = useState(0);

  useEffect(() => { loadCounts(); }, []);

  async function loadCounts() {
    try {
      const [pontos, tipos] = await Promise.all([fetchPontos(), fetchTiposEletronicos()]);
      setPontosCount(pontos?.length ?? 0);
      setTiposCount(tipos?.length ?? 0);
    } catch {}
  }

  async function handleLogout() {
    Alert.alert('Sair', 'Deseja realmente sair do painel admin?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: async () => { await logout(); router.replace('/tabs/settings'); } },
    ]);
  }

  if (!isLoading && !isAuthenticated) return <Redirect href="/admin/login" />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.white} />
        </Pressable>
        <Text style={styles.headerTitle}>Painel Admin</Text>
        <Pressable onPress={handleLogout} hitSlop={12} accessibilityLabel="Sair">
          <MaterialCommunityIcons name="logout" size={24} color={Colors.white} />
        </Pressable>
      </View>
      <View style={styles.content}>
        <Text style={styles.welcome}>Bem-vindo, {username ?? 'Admin'} </Text>
        <Pressable style={({ pressed }) => [styles.menuCard, pressed && styles.menuCardPressed]} onPress={() => router.push('/admin/points')}>
          <View style={styles.menuCardIcon}>
            <MaterialCommunityIcons name="map-marker-multiple" size={32} color={Colors.secondary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuCardTitle}>Pontos de Coleta</Text>
            <Text style={styles.menuCardSub}>{pontosCount} pontos cadastrados</Text>
          </View>
          <Text style={styles.menuCardAction}>Gerenciar</Text>
        </Pressable>
        <Pressable style={({ pressed }) => [styles.menuCard, pressed && styles.menuCardPressed]} onPress={() => router.push('/admin/categories')}>
          <View style={styles.menuCardIcon}>
            <MaterialCommunityIcons name="shape" size={32} color={Colors.secondary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.menuCardTitle}>Tipos de Eletrônicos</Text>
            <Text style={styles.menuCardSub}>{tiposCount} tipos cadastrados</Text>
          </View>
          <Text style={styles.menuCardAction}>Gerenciar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: Colors.white },
  content: { padding: 16 },
  welcome: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 20 },
  menuCard: { backgroundColor: Colors.backgroundLight, borderRadius: 16, padding: 20, flexDirection: 'row', alignItems: 'center', marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  menuCardPressed: { opacity: 0.9, transform: [{ scale: 0.97 }] },
  menuCardIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuCardTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  menuCardSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  menuCardAction: { fontSize: 13, fontWeight: '600', color: Colors.secondary },
});
