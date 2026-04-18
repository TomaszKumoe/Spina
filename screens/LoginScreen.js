import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator
} from 'react-native';
import { supabase } from '../lib/supabase';
import { C } from '../theme/colors';

export default function LoginScreen({ navigation }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin]   = useState(true);
  const [loading, setLoading]   = useState(false);
  const [error, setError]               = useState('');
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [cooldown, setCooldown]         = useState(0); // seconds remaining
  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearInterval(timerRef.current);
  }, []);

  function startCooldown(seconds = 60) {
    setCooldown(seconds);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCooldown(s => {
        if (s <= 1) { clearInterval(timerRef.current); return 0; }
        return s - 1;
      });
    }, 1000);
  }

  function friendlyError(msg = '') {
    if (msg.includes('rate limit') || msg.includes('security purposes')) {
      startCooldown(60);
      return 'rate_limited';
    }
    if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials'))
      return 'Nieprawidłowy email lub hasło.';
    if (msg.includes('Email not confirmed'))
      return 'Potwierdź email — kliknij link w wiadomości od Supabase.';
    if (msg.includes('already registered') || msg.includes('already been registered'))
      return 'Ten email jest już zarejestrowany. Zaloguj się.';
    if (msg.includes('Password should be'))
      return 'Hasło musi mieć co najmniej 6 znaków.';
    return msg;
  }

  async function handleSubmit() {
    setError('');
    setNeedsConfirm(false);
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        // App.js onAuthStateChange handles navigation automatically
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        // If session is null the user needs to confirm their email first
        if (!data.session) {
          setNeedsConfirm(true);
        }
        // If email confirmation is disabled, onAuthStateChange fires and App.js routes to Home
      }
    } catch (e) {
      setError(friendlyError(e.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.inner}>

        {/* Logo */}
        <View style={styles.logoWrap}>
          <Text style={styles.logoText}>spina</Text>
          <Text style={styles.logoSub}>anatomy · dietetics · genetics</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            {isLogin ? 'Zaloguj się' : 'Utwórz konto'}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={C.muted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Hasło"
            placeholderTextColor={C.muted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {needsConfirm ? (
            <Text style={styles.confirm}>
              Wysłaliśmy link na {email}. Kliknij go, żeby potwierdzić konto, a potem wróć tutaj i zaloguj się.
            </Text>
          ) : null}

          {error === 'rate_limited' ? (
            <View style={styles.cooldownBox}>
              <Text style={styles.cooldownTitle}>Zbyt wiele prób</Text>
              <Text style={styles.cooldownSub}>
                {cooldown > 0
                  ? `Spróbuj ponownie za ${cooldown} s`
                  : 'Możesz spróbować ponownie.'}
              </Text>
            </View>
          ) : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : null}

          <TouchableOpacity
            style={[styles.btn, (loading || needsConfirm || cooldown > 0) && styles.btnDisabled]}
            onPress={handleSubmit}
            disabled={loading || needsConfirm || cooldown > 0}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : cooldown > 0
                ? <Text style={styles.btnText}>{cooldown}s</Text>
                : <Text style={styles.btnText}>{isLogin ? 'Zaloguj' : 'Zarejestruj'}</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity onPress={() => { setIsLogin(!isLogin); setError(''); }}>
            <Text style={styles.switchText}>
              {isLogin ? 'Nie masz konta? Zarejestruj się' : 'Masz już konto? Zaloguj się'}
            </Text>
          </TouchableOpacity>
        </View>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen:     { flex: 1, backgroundColor: C.bg },
  inner:      { flex: 1, justifyContent: 'center', padding: 24 },
  logoWrap:   { alignItems: 'center', marginBottom: 40 },
  logoText:   { fontSize: 48, fontWeight: '900', color: C.text, letterSpacing: -2 },
  logoSub:    { fontSize: 12, color: C.muted, letterSpacing: 1, marginTop: 4 },
  card:       { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 24, padding: 24, gap: 12 },
  cardTitle:  { fontSize: 20, fontWeight: '900', color: C.text, marginBottom: 8 },
  input:      { backgroundColor: C.bg, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 14, fontSize: 15, color: C.text },
  error:        { fontSize: 13, color: '#ff5555', textAlign: 'center' },
  cooldownBox:  { backgroundColor: '#1a0808', borderWidth: 1, borderColor: '#5a1010', borderRadius: 12, padding: 12, alignItems: 'center', gap: 4 },
  cooldownTitle:{ fontSize: 13, fontWeight: '800', color: '#ff5555' },
  cooldownSub:  { fontSize: 13, color: C.muted },
  btn:          { backgroundColor: '#cc2200', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 4 },
  btnDisabled:  { backgroundColor: '#4a1010', opacity: 0.7 },
  btnText:    { fontSize: 15, fontWeight: '800', color: '#fff' },
  switchText: { fontSize: 13, color: C.muted, textAlign: 'center', marginTop: 4 },
  confirm:    { fontSize: 13, color: '#4a9ee8', textAlign: 'center', lineHeight: 20, padding: 4 },
});
