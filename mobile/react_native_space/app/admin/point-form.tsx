import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, Pressable, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router, Redirect } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../contexts/AuthContext';
import { fetchPontoById, fetchTiposEletronicos, createPonto, updatePonto } from '../../services/api';
import type { TipoEletronico } from '../../types';

export default function AdminPointFormScreen() {
  const { pointId = '' } = useLocalSearchParams<{ pointId: string }>();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const isEdit = !!pointId;
  const [nome, setNome] = useState('');
  const [endereco, setEndereco] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [horario, setHorario] = useState('');
  const [telefone, setTelefone] = useState('');
  const [tiposAceitos, setTiposAceitos] = useState<string[]>([]);
  const [allTipos, setAllTipos] = useState<TipoEletronico[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => { loadTipos(); if (isEdit) loadPoint(); }, [pointId]);

  async function loadTipos() { try { const d = await fetchTiposEletronicos(); setAllTipos(d ?? []); } catch {} }
  async function loadPoint() {
    setLoadingData(true);
    try { const d = await fetchPontoById(pointId); if (d) { setNome(d?.nome ?? ''); setEndereco(d?.endereco ?? ''); setLatitude(String(d?.latitude ?? '')); setLongitude(String(d?.longitude ?? '')); setHorario(d?.horarioFuncionamento ?? ''); setTelefone(d?.telefone ?? ''); setTiposAceitos(d?.tiposAceitos ?? []); } } catch {}
    setLoadingData(false);
  }
  async function useCurrentLocation() {
    try { const { status } = await Location.requestForegroundPermissionsAsync(); if (status !== 'granted') { Alert.alert('Permissão', 'Permissão de localização negada'); return; }
      const loc = await Location.getCurrentPositionAsync({}); setLatitude(String(loc?.coords?.latitude ?? '')); setLongitude(String(loc?.coords?.longitude ?? '')); } catch { Alert.alert('Erro', 'Não foi possível obter a localização'); }
  }
  function toggleTipo(t: string) { setTiposAceitos(prev => (prev ?? []).includes(t) ? (prev ?? []).filter(x => x !== t) : [...(prev ?? []), t]); }
  function validate() {
    const e: Record<string, string> = {};
    if (!(nome?.trim())) e.nome = 'Nome é obrigatório';
    if (!(endereco?.trim())) e.endereco = 'Endereço é obrigatório';
    const lat = parseFloat(latitude); const lng = parseFloat(longitude);
    if (isNaN(lat) || lat < -90 || lat > 90) e.latitude = 'Latitude inválida';
    if (isNaN(lng) || lng < -180 || lng > 180) e.longitude = 'Longitude inválida';
    setErrors(e); return Object.keys(e).length === 0;
  }
  async function handleSave() {
    if (!validate()) return; setSaving(true);
    try {
      const body = { nome: nome.trim(), endereco: endereco.trim(), latitude: parseFloat(latitude), longitude: parseFloat(longitude), horarioFuncionamento: horario.trim(), telefone: telefone.trim(), tiposAceitos };
      if (isEdit) await updatePonto(pointId, body); else await createPonto(body);
      router.back();
    } catch (err: unknown) {
      const campos = (err as any)?.response?.data?.campos;
      if (campos) setErrors(campos); else Alert.alert('Erro', (err as any)?.response?.data?.erro ?? 'Erro ao salvar ponto');
    }
    setSaving(false);
  }

  if (!authLoading && !isAuthenticated) return <Redirect href="/admin/login" />;
  if (loadingData) return <SafeAreaView style={styles.container}><ActivityIndicator size="large" color={Colors.secondary} style={{ marginTop: 40 }} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}><MaterialCommunityIcons name="arrow-left" size={24} color={Colors.white} /></Pressable>
        <Text style={styles.headerTitle}>{isEdit ? 'Editar Ponto' : 'Novo Ponto'}</Text>
        <View style={{ width: 24 }} />
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Field label="Nome *" value={nome} onChangeText={setNome} error={errors?.nome} placeholder="Nome do ponto" />
          <Field label="Endereço *" value={endereco} onChangeText={setEndereco} error={errors?.endereco} placeholder="Endereço completo" />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}><Field label="Latitude *" value={latitude} onChangeText={setLatitude} error={errors?.latitude} placeholder="-16.3281" keyboardType="numeric" /></View>
            <View style={{ flex: 1 }}><Field label="Longitude *" value={longitude} onChangeText={setLongitude} error={errors?.longitude} placeholder="-48.9530" keyboardType="numeric" /></View>
          </View>
          <Pressable style={styles.locationButton} onPress={useCurrentLocation}>
            <MaterialCommunityIcons name="crosshairs-gps" size={18} color={Colors.brown} />
            <Text style={styles.locationButtonText}>Usar Localização Atual</Text>
          </Pressable>
          <Field label="Horário de Funcionamento" value={horario} onChangeText={setHorario} placeholder="Seg-Sex 8h-18h" />
          <Field label="Telefone" value={telefone} onChangeText={setTelefone} placeholder="(62) 99999-9999" keyboardType="phone-pad" />
          <Text style={styles.sectionLabel}>Tipos Aceitos</Text>
          <View style={styles.tiposGrid}>
            {(allTipos ?? []).map(t => { const sel = (tiposAceitos ?? []).includes(t?.nome ?? ''); return (
              <Pressable key={t?.id ?? t?.nome} style={[styles.tipoChip, sel && styles.tipoChipSel]} onPress={() => toggleTipo(t?.nome ?? '')}>
                <Text style={[styles.tipoChipText, sel && styles.tipoChipTextSel]}>{t?.nome ?? ''}</Text>
              </Pressable>
            ); })}
            {(allTipos?.length ?? 0) === 0 && <Text style={{ fontSize: 14, color: Colors.textSecondary }}>Nenhum tipo cadastrado</Text>}
          </View>
          <Pressable style={[styles.saveButton, saving && { opacity: 0.7 }]} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.saveButtonText}>Salvar</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, value, onChangeText, error, placeholder, keyboardType }: { label: string; value: string; onChangeText: (v: string) => void; error?: string; placeholder?: string; keyboardType?: 'default' | 'numeric' | 'phone-pad' }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={[styles.fieldInput, error && { borderColor: Colors.danger }]} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={Colors.textSecondary} keyboardType={keyboardType ?? 'default'} />
      {error ? <Text style={{ fontSize: 12, color: Colors.danger, marginTop: 4 }}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: Colors.white },
  form: { padding: 16, paddingBottom: 40 },
  locationButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.brown, borderRadius: 8, paddingVertical: 10, gap: 8, marginBottom: 16 },
  locationButtonText: { fontSize: 14, fontWeight: '600', color: Colors.brown },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: Colors.text, marginTop: 8, marginBottom: 10 },
  tiposGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  tipoChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16, backgroundColor: Colors.backgroundLight },
  tipoChipSel: { backgroundColor: Colors.secondary },
  tipoChipText: { fontSize: 14, fontWeight: '600', color: Colors.primary },
  tipoChipTextSel: { color: Colors.white },
  saveButton: { backgroundColor: Colors.secondary, paddingVertical: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  saveButtonText: { fontSize: 16, fontWeight: '700', color: Colors.white },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 6 },
  fieldInput: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: Platform.OS === 'ios' ? 12 : 10, fontSize: 15, color: Colors.text, backgroundColor: Colors.white },
});
