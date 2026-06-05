import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { Colors } from '../../constants/colors';
import { RADIUS_OPTIONS } from '../../constants/config';
import { useSettings } from '../../contexts/SettingsContext';
import { useAuth } from '../../contexts/AuthContext';

export default function SettingsScreen() {
  const { radiusKm, setRadiusKm } = useSettings();
  const { isAuthenticated, username, logout } = useAuth();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Configurações</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Search radius */}
        <Text style={styles.sectionTitle}>Busca por Proximidade</Text>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Raio de busca padrão</Text>
          <View style={styles.radiusRow}>
            {RADIUS_OPTIONS.map((r) => (
              <Pressable
                key={r}
                style={[
                  styles.radiusChip,
                  r === radiusKm && styles.radiusChipActive,
                ]}
                onPress={() => setRadiusKm(r)}
              >
                <Text
                  style={[
                    styles.radiusChipText,
                    r === radiusKm && styles.radiusChipTextActive,
                  ]}
                >
                  {r} km
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Admin section */}
        <Text style={styles.sectionTitle}>Administração</Text>
        {isAuthenticated ? (
          <View style={styles.card}>
            <View style={styles.adminLoggedRow}>
              <MaterialCommunityIcons
                name="account-check"
                size={24}
                color={Colors.secondary}
              />
              <Text style={styles.adminLoggedText}>
                Logado como {username ?? 'admin'}
              </Text>
            </View>
            <Pressable
              style={styles.adminButton}
              onPress={() => router.push('/admin/dashboard')}
            >
              <MaterialCommunityIcons
                name="view-dashboard"
                size={20}
                color={Colors.white}
              />
              <Text style={styles.adminButtonText}>Painel Admin</Text>
            </Pressable>
            <Pressable
              style={styles.logoutButton}
              onPress={() => logout()}
            >
              <MaterialCommunityIcons
                name="logout"
                size={20}
                color={Colors.danger}
              />
              <Text style={styles.logoutButtonText}>Sair</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            style={styles.card}
            onPress={() => router.push('/admin/login')}
          >
            <View style={styles.adminCardRow}>
              <MaterialCommunityIcons
                name="lock"
                size={28}
                color={Colors.brown}
              />
              <View style={{ marginLeft: 12, flex: 1 }}>
                <Text style={styles.adminCardTitle}>
                  Área Administrativa
                </Text>
                <Text style={styles.adminCardSub}>
                  Acesse o painel de gerenciamento
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color={Colors.textSecondary}
              />
            </View>
          </Pressable>
        )}

        {/* About */}
        <Text style={styles.sectionTitle}>Sobre</Text>
        <View style={styles.card}>
          <Text style={styles.aboutTitle}>EcoColeta</Text>
          <Text style={styles.aboutText}>
            Encontre pontos de coleta de lixo eletrônico próximos a você.
          </Text>
          <Text style={styles.versionText}>
            Versão {Constants?.expoConfig?.version ?? '1.0.0'}
          </Text>
        </View>
      </ScrollView>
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
  scrollContent: { padding: 16, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 8,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  radiusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  radiusChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.backgroundLight,
  },
  radiusChipActive: { backgroundColor: Colors.secondary },
  radiusChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  radiusChipTextActive: { color: Colors.white },
  adminCardRow: { flexDirection: 'row', alignItems: 'center' },
  adminCardTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  adminCardSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  adminLoggedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  adminLoggedText: { fontSize: 15, fontWeight: '600', color: Colors.text },
  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.secondary,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
    marginBottom: 8,
  },
  adminButtonText: { fontSize: 16, fontWeight: '600', color: Colors.white },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.danger,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  logoutButtonText: { fontSize: 15, fontWeight: '600', color: Colors.danger },
  aboutTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
    marginBottom: 4,
  },
  aboutText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  versionText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 12,
  },
});
