import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminLoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!(username?.trim())) { setError('Informe o nome de usuário'); return; }
    if (!password) { setError('Informe a senha'); return; }
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
      router.back();
    } catch (err: unknown) {
      const status = (err as any)?.response?.status;
      setError(status === 401 || status === 403 ? 'Credenciais inválidas' : 'Erro ao conectar ao servidor');
    }
    setLoading(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Pressable onPress={() => router.back()} style={styles.backRow} hitSlop={12}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={Colors.textSecondary} />
            <Text style={styles.backText}>Voltar</Text>
          </Pressable>
          <View style={styles.card}>
            <MaterialCommunityIcons name="leaf" size={48} color={Colors.primary} style={{ alignSelf: 'center' }} />
            <Text style={styles.title}>Login Administrativo</Text>
            <Text style={styles.label}>Usuário</Text>
            <TextInput style={styles.input} value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} placeholder="admin" placeholderTextColor={Colors.textSecondary} />
            <Text style={styles.label}>Senha</Text>
            <View style={styles.passwordRow}>
              <TextInput style={[styles.input, styles.passwordInput]} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} placeholder="••••••" placeholderTextColor={Colors.textSecondary} />
              <Pressable style={styles.eyeButton} onPress={() => setShowPassword(!showPassword)} hitSlop={8}>
                <MaterialCommunityIcons name={showPassword ? 'eye-off' : 'eye'} size={22} color={Colors.textSecondary} />
              </Pressable>
            </View>
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
            <Pressable style={[styles.loginButton, loading && { opacity: 0.7 }]} onPress={handleLogin} disabled={loading}>
              {loading ? <ActivityIndicator color={Colors.white} /> : <Text style={styles.loginButtonText}>Entrar</Text>}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.brownBg },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  backRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 24 },
  backText: { fontSize: 15, color: Colors.textSecondary },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 8, elevation: 4 },
  title: { fontSize: 20, fontWeight: '700', color: Colors.text, textAlign: 'center', marginTop: 12, marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text, marginBottom: 6, marginTop: 12 },
  input: { borderWidth: 1, borderColor: Colors.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: Platform.OS === 'ios' ? 12 : 10, fontSize: 16, color: Colors.text, backgroundColor: Colors.white },
  passwordRow: { position: 'relative' as const },
  passwordInput: { paddingRight: 44 },
  eyeButton: { position: 'absolute' as const, right: 12, top: 0, bottom: 0, justifyContent: 'center' as const },
  errorText: { color: Colors.danger, fontSize: 14, marginTop: 12, textAlign: 'center' },
  loginButton: { backgroundColor: Colors.secondary, paddingVertical: 14, borderRadius: 8, alignItems: 'center' as const, marginTop: 20 },
  loginButtonText: { fontSize: 16, fontWeight: '700', color: Colors.white },
});
