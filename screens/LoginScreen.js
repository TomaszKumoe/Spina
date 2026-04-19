import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  Animated, Easing, KeyboardAvoidingView, Platform,
  ActivityIndicator, Dimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import PulseLoop from '../components/PulseLoop';
import { supabase } from '../lib/supabase';

const { width: W, height: H } = Dimensions.get('window');

const BG      = '#0F0508';
const SURFACE = '#1a0c14';
const BORDER  = '#2e1828';
const TEXT    = '#F0E6D0';
const MUTED   = '#6a5060';
const GREEN   = '#00ee77';

// ── Pulsing glow behind logo ───────────────────────────────────────────────────
function GlowPulse({ anim }) {
  const scale   = anim.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.15] });
  const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.08, 0.22] });
  return (
    <Animated.View style={{
      position: 'absolute',
      width: W * 1.1, height: W * 1.1,
      borderRadius: W * 0.55,
      backgroundColor: GREEN,
      top: H * 0.05, left: -W * 0.05,
      opacity, transform: [{ scale }],
    }} pointerEvents="none" />
  );
}

// ── Falujące kropki pod inputem ────────────────────────────────────────────────
function TypingDots({ active }) {
  const a = useRef(new Animated.Value(0)).current;
  const b = useRef(new Animated.Value(0)).current;
  const c = useRef(new Animated.Value(0)).current;
  const loopRef = useRef(null);

  useEffect(() => {
    loopRef.current?.stop();
    [a, b, c].forEach(d => d.setValue(0));
    if (!active) return;

    const bounce = (d) => Animated.sequence([
      Animated.timing(d, { toValue: -20, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(d, { toValue: 0,   duration: 180, easing: Easing.in(Easing.quad),  useNativeDriver: true }),
    ]);

    loopRef.current = Animated.loop(
      Animated.sequence([
        Animated.stagger(130, [bounce(a), bounce(b), bounce(c)]),
        Animated.delay(100),
      ])
    );
    loopRef.current.start();
    return () => loopRef.current?.stop();
  }, [active]);

  return (
    <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 6, marginTop: 8, marginBottom: 4, height: 24, alignItems: 'flex-end' }}>
      {[a, b, c].map((d, i) => (
        <Animated.View key={i} style={{
          width: 8, height: 8, borderRadius: 2,
          backgroundColor: GREEN,
          opacity: active ? 1 : 0.15,
          transform: [{ translateY: d }],
        }} />
      ))}
    </View>
  );
}

// ── Input z animowaną ramką + skok na literę ───────────────────────────────────
const AuthInput = React.forwardRef(function AuthInput({ style, placeholder, value, onChangeText, ...props }, ref) {
  const borderAnim = useRef(new Animated.Value(0)).current;
  const [focused, setFocused] = useState(false);
  const [typing,  setTyping]  = useState(false);
  const typingTimer = useRef(null);

  const onFocus = () => {
    setFocused(true);
    Animated.timing(borderAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
    props.onFocus?.();
  };
  const onBlur = () => {
    setFocused(false);
    setTyping(false);
    Animated.timing(borderAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
    props.onBlur?.();
  };

  const handleChangeText = (t) => {
    onChangeText?.(t);
    setTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setTyping(false), 800);

  };

  const borderColor = borderAnim.interpolate({ inputRange: [0, 1], outputRange: [BORDER, GREEN] });

  return (
    <View style={style}>
      <Animated.View style={{
        borderWidth: 1.5, borderColor, borderRadius: 14,
        backgroundColor: SURFACE,
      }}>
        <TextInput
          ref={ref}
          value={value}
          onChangeText={handleChangeText}
          placeholder={placeholder}
          {...props}
          onFocus={onFocus}
          onBlur={onBlur}
          style={{ padding: 16, fontSize: 15, color: TEXT }}
          placeholderTextColor={MUTED}
        />
      </Animated.View>
      <TypingDots active={focused && typing} />
    </View>
  );
});

// ── Główny ekran ───────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const [step, setStep]                 = useState('email');
  const [isLogin, setIsLogin]           = useState(true);
  const [email, setEmail]               = useState('');
  const [password, setPassword]         = useState('');
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [cooldown, setCooldown]         = useState(0);

  const timerRef = useRef(null);
  const passRef  = useRef(null);

  // Ciągła animacja pulsu (jednolita pętla)
  const pulseAnim = useRef(new Animated.Value(0)).current;

  // Wejście elementów
  const enterAnim = useRef(new Animated.Value(0)).current;
  const enterY    = useRef(new Animated.Value(30)).current;

  // Przejście między krokami
  const stepFade = useRef(new Animated.Value(1)).current;
  const stepX    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pętla pulsu tła — spokojna, 3 sekundy na cykl
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    // Wejście całego ekranu
    Animated.parallel([
      Animated.timing(enterAnim, { toValue: 1, duration: 700, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      Animated.spring(enterY, { toValue: 0, tension: 55, friction: 9, useNativeDriver: true }),
    ]).start();

    return () => clearInterval(timerRef.current);
  }, []);

  function transition(newStep, dir) {
    setError('');
    Animated.parallel([
      Animated.timing(stepFade, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(stepX, { toValue: -22 * dir, duration: 150, easing: Easing.in(Easing.ease), useNativeDriver: true }),
    ]).start(() => {
      setStep(newStep);
      stepX.setValue(28 * dir);
      Animated.parallel([
        Animated.timing(stepFade, { toValue: 1, duration: 240, useNativeDriver: true }),
        Animated.spring(stepX, { toValue: 0, tension: 80, friction: 12, useNativeDriver: true }),
      ]).start(() => { if (newStep === 'password') passRef.current?.focus(); });
    });
  }

  function goForward() {
    if (!email.trim()) { setError('Wpisz adres email.'); return; }
    transition('password', 1);
  }
  function goBack() {
    setPassword('');
    transition('email', -1);
  }

  function startCooldown(s = 60) {
    setCooldown(s);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setCooldown(c => {
      if (c <= 1) { clearInterval(timerRef.current); return 0; }
      return c - 1;
    }), 1000);
  }

  function friendlyError(msg = '') {
    if (msg.includes('rate limit') || msg.includes('security purposes')) { startCooldown(60); return 'rate_limited'; }
    if (msg.includes('Invalid login credentials') || msg.includes('invalid_credentials')) return 'Nieprawidłowy email lub hasło.';
    if (msg.includes('Email not confirmed')) return 'Potwierdź email — kliknij link w wiadomości.';
    if (msg.includes('already registered') || msg.includes('already been registered')) return 'Ten email jest już zarejestrowany. Zaloguj się.';
    if (msg.includes('Password should be')) return 'Hasło musi mieć co najmniej 6 znaków.';
    return msg;
  }

  async function handleSubmit() {
    setError(''); setNeedsConfirm(false); setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) setNeedsConfirm(true);
      }
    } catch (e) {
      setError(friendlyError(e.message));
    } finally {
      setLoading(false);
    }
  }

  const btnDisabled = loading || needsConfirm || cooldown > 0;

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>

      {/* Animowany puls — jeden duży okrąg w kolorze zielonym */}
      <GlowPulse anim={pulseAnim} />

<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>

        {/* Logo */}
        <Animated.View style={{
          alignItems: 'center', paddingTop: H * 0.11,
          opacity: enterAnim, transform: [{ translateY: enterY }],
        }}>
          {/* Kreska górna — kształt krążka */}
          <View style={{ width: 48, height: 6, borderRadius: 3, backgroundColor: GREEN, marginBottom: 12, opacity: 0.9 }}/>

          <Text style={{ fontSize: 64, fontWeight: '900', color: TEXT, letterSpacing: -4, lineHeight: 62 }}>
            spina
          </Text>

          {/* Kreska dolna */}
          <View style={{ width: 48, height: 6, borderRadius: 3, backgroundColor: GREEN, marginTop: 12, opacity: 0.9 }}/>

          <Text style={{ fontSize: 10, color: MUTED, letterSpacing: 3.5, marginTop: 16, textTransform: 'uppercase' }}>
            anatomy · dietetics · genetics
          </Text>
        </Animated.View>

        {/* Formularz */}
        <Animated.View style={{
          flex: 1, justifyContent: 'flex-end', paddingHorizontal: 22, paddingBottom: 44,
          opacity: enterAnim, transform: [{ translateY: enterY }],
        }}>

          {/* Cienka zielona linia nad formularzem */}
          <View style={{ height: 1, backgroundColor: GREEN, opacity: 0.15, marginBottom: 28 }}/>

          <Animated.View style={{ opacity: stepFade, transform: [{ translateX: stepX }] }}>

            {step === 'email' ? (

              /* ── Krok 1: Email ── */
              <View>
                <Text style={{ fontSize: 24, fontWeight: '900', color: TEXT, marginBottom: 3 }}>
                  {isLogin ? 'Witaj z powrotem' : 'Zacznij przygodę'}
                </Text>
                <Text style={{ fontSize: 13, color: MUTED, marginBottom: 22, lineHeight: 19 }}>
                  {isLogin ? 'Podaj email, żeby kontynuować naukę' : 'Utwórz konto i zacznij uczyć się anatomii'}
                </Text>

                <AuthInput
                  placeholder="Adres email"
                  value={email}
                  onChangeText={t => { setEmail(t); setError(''); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  onSubmitEditing={goForward}
                  returnKeyType="next"
                  autoFocus
                />

                {!!error && <Text style={{ fontSize: 13, color: '#ff5555', marginBottom: 8 }}>{error}</Text>}

                <PulseLoop min={0.98} max={1.02} duration={1400}>
                  <TouchableOpacity
                    style={{
                      backgroundColor: GREEN, borderRadius: 14, padding: 17,
                      alignItems: 'center', marginTop: 4,
                      shadowColor: GREEN, shadowOpacity: 0.4, shadowRadius: 24,
                      shadowOffset: { width: 0, height: 8 }, elevation: 10,
                    }}
                    onPress={goForward} activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 15, fontWeight: '900', color: BG, letterSpacing: 0.2 }}>
                      Kontynuuj
                    </Text>
                  </TouchableOpacity>
                </PulseLoop>

                <TouchableOpacity
                  onPress={() => { setIsLogin(l => !l); setError(''); }}
                  style={{ marginTop: 20, alignItems: 'center' }} activeOpacity={0.7}
                >
                  <Text style={{ fontSize: 13, color: MUTED }}>
                    {isLogin ? 'Nie masz konta? ' : 'Masz już konto? '}
                    <Text style={{ color: GREEN, fontWeight: '700' }}>
                      {isLogin ? 'Zarejestruj się' : 'Zaloguj się'}
                    </Text>
                  </Text>
                </TouchableOpacity>
              </View>

            ) : (

              /* ── Krok 2: Hasło ── */
              <View>
                {/* Wstecz + chip emaila */}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22 }}>
                  <TouchableOpacity
                    onPress={goBack}
                    style={{
                      width: 38, height: 38, borderRadius: 10,
                      backgroundColor: SURFACE, borderWidth: 1.5, borderColor: BORDER,
                      alignItems: 'center', justifyContent: 'center',
                    }} activeOpacity={0.7}
                  >
                    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                      <Path d="M19 12H5M5 12L12 19M5 12L12 5"
                        stroke={TEXT} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"/>
                    </Svg>
                  </TouchableOpacity>
                  <View style={{
                    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8,
                    backgroundColor: SURFACE, borderWidth: 1.5, borderColor: GREEN + '44',
                    borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12,
                  }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: GREEN }}/>
                    <Text style={{ fontSize: 13, color: MUTED, flex: 1 }} numberOfLines={1}>{email}</Text>
                  </View>
                </View>

                <Text style={{ fontSize: 24, fontWeight: '900', color: TEXT, marginBottom: 3 }}>
                  {isLogin ? 'Podaj hasło' : 'Utwórz hasło'}
                </Text>
                <Text style={{ fontSize: 13, color: MUTED, marginBottom: 22, lineHeight: 19 }}>
                  {isLogin ? 'Twoje hasło do konta Spina' : 'Minimum 6 znaków'}
                </Text>

                <AuthInput
                  ref={passRef}
                  placeholder="Hasło"
                  value={password}
                  onChangeText={t => { setPassword(t); setError(''); }}
                  secureTextEntry
                  onSubmitEditing={handleSubmit}
                  returnKeyType="done"
                />

                {needsConfirm && (
                  <View style={{
                    backgroundColor: '#041220', borderWidth: 1.5, borderColor: GREEN + '33',
                    borderRadius: 12, padding: 14, marginBottom: 10,
                  }}>
                    <Text style={{ fontSize: 13, color: GREEN, lineHeight: 20, opacity: 0.85 }}>
                      Link aktywacyjny wysłany na{'\n'}
                      <Text style={{ fontWeight: '800' }}>{email}</Text>
                    </Text>
                  </View>
                )}

                {error === 'rate_limited' ? (
                  <View style={{
                    backgroundColor: '#180808', borderWidth: 1.5, borderColor: '#aa1100',
                    borderRadius: 12, padding: 12, marginBottom: 10,
                  }}>
                    <Text style={{ fontSize: 13, fontWeight: '800', color: '#ff5555' }}>Zbyt wiele prób</Text>
                    <Text style={{ fontSize: 13, color: MUTED, marginTop: 2 }}>
                      {cooldown > 0 ? `Spróbuj za ${cooldown} s` : 'Możesz spróbować ponownie.'}
                    </Text>
                  </View>
                ) : !!error ? (
                  <Text style={{ fontSize: 13, color: '#ff5555', marginBottom: 10 }}>{error}</Text>
                ) : null}

                <TouchableOpacity
                  style={{
                    backgroundColor: btnDisabled ? SURFACE : GREEN,
                    borderRadius: 14, padding: 17, alignItems: 'center', marginTop: 4,
                    opacity: btnDisabled ? 0.5 : 1,
                    shadowColor: GREEN, shadowOpacity: btnDisabled ? 0 : 0.3,
                    shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
                    elevation: btnDisabled ? 0 : 10,
                  }}
                  onPress={handleSubmit} disabled={btnDisabled} activeOpacity={0.8}
                >
                  {loading
                    ? <ActivityIndicator color={BG} />
                    : cooldown > 0
                      ? <Text style={{ fontSize: 15, fontWeight: '900', color: BG }}>{cooldown}s</Text>
                      : <Text style={{ fontSize: 15, fontWeight: '900', color: BG, letterSpacing: 0.2 }}>
                          {isLogin ? 'Zaloguj się' : 'Utwórz konto'}
                        </Text>
                  }
                </TouchableOpacity>
              </View>
            )}

          </Animated.View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}
