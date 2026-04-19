import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, BackHandler, Animated, Easing } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useLessonColors, fT } from '../lesson/lessonTheme';
import { BASE_L1A } from '../lesson/lessonData';
import { playOk, playNo, playWin } from '../lesson/lessonAudio';
import { supabase } from '../lib/supabase';
import { useProfile } from '../lib/useProfile';
import {
  IdentifyEx, TapEx, Func1Ex, OrdEx,
  ElimEx, MatchEx, Func3Ex, WriteEx,
} from '../lesson/ExerciseComponents';

function useFadeSlideIn(delay = 0, dy = 20, duration = 300) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(dy)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity,     { toValue: 1, duration, delay, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
      Animated.timing(translateY,  { toValue: 0, duration, delay, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
    ]).start();
  }, []);
  return { opacity, transform: [{ translateY }] };
}

function TopBar({ progress, streak, onBack, score }) {
  const lc = useLessonColors();
  const progressAnim = useRef(new Animated.Value(progress)).current;
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: Math.max(0.02, progress),
      duration: 350,
      useNativeDriver: false,
      easing: Easing.out(Easing.quad),
    }).start();
  }, [progress]);

  return (
    <View style={{ paddingHorizontal: 18, paddingTop: 52, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <TouchableOpacity onPress={onBack} style={{ padding: 10 }}>
        <Text style={{ fontSize: 22, color: lc.bone }}>←</Text>
      </TouchableOpacity>
      <View style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: lc.faint, overflow: 'hidden' }}>
        <Animated.View style={{
          height: '100%', borderRadius: 3, backgroundColor: lc.green,
          width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
        }} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {streak >= 2 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: lc.amber + '18', paddingVertical: 3, paddingHorizontal: 8, borderRadius: 8 }}>
            <Svg width={9} height={13} viewBox="0 0 9 13">
              <Path d="M5.5 0L2 6H5L2.5 13L9 5H5.5L7 0Z" fill={lc.amber}/>
            </Svg>
            <Text style={{ fontSize: 10, fontWeight: '800', color: lc.amber }}>{streak}</Text>
          </View>
        )}
        <Text style={{ fontSize: 13, fontWeight: '900', color: lc.green, minWidth: 44, textAlign: 'right' }}>
          {score} XP
        </Text>
      </View>
    </View>
  );
}

function PartSelector({ timeA, onSelectA, onSelectB, onBack }) {
  const lc = useLessonColors();
  const doneA = timeA !== null;
  const tagStyle  = useFadeSlideIn(0,  -12, 260);
  const titleStyle = useFadeSlideIn(80, 16, 320);
  const cardsStyle = useFadeSlideIn(180, 24, 360);
  return (
    <View style={{ flex: 1, backgroundColor: lc.bg0 }}>
      <TouchableOpacity onPress={onBack} style={{ padding: 10, margin: 16 }}>
        <Text style={{ fontSize: 22, color: lc.bone }}>←</Text>
      </TouchableOpacity>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 36, padding: 28 }}>
        <View style={{ alignItems: 'center' }}>
          <Animated.Text style={[{ fontSize: 10, fontWeight: '700', color: lc.green, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 8 }, tagStyle]}>
            Lekcja 1
          </Animated.Text>
          <Animated.Text style={[{ fontSize: 26, fontWeight: '900', color: lc.bone }, titleStyle]}>
            Układ pokarmowy
          </Animated.Text>
          <Animated.Text style={[{ fontSize: 13, color: lc.mut, marginTop: 5 }, titleStyle]}>
            Usta · Przełyk · Żołądek
          </Animated.Text>
        </View>
        <Animated.View style={[{ flexDirection: 'row', gap: 28, alignItems: 'center' }, cardsStyle]}>
          {[
            { p: 'a', label: 'Część 1a', sub: 'Usta · Przełyk', done: doneA, time: timeA, active: true, onSel: onSelectA },
            { p: 'b', label: 'Część 1b', sub: 'Żołądek', done: false, time: null, active: doneA, onSel: onSelectB },
          ].map(({ p, label, sub, done, time, active, onSel }) => (
            <TouchableOpacity key={p} onPress={active ? onSel : undefined}
              style={{ alignItems: 'center', gap: 10, opacity: active ? 1 : 0.3 }}>
              <View style={{ width: 88, height: 88, borderRadius: 44, borderWidth: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: lc.card, borderColor: done ? lc.green : p === 'a' ? lc.amber : lc.green }}>
                <Text style={{ fontSize: 24, color: done ? lc.green : active ? (p === 'a' ? lc.amber : lc.green) : lc.faint }}>★</Text>
              </View>
              <Text style={{ fontSize: 13, fontWeight: '800', color: active ? lc.bone : lc.mut }}>{label}</Text>
              <Text style={{ fontSize: 11, color: lc.mut }}>{sub}</Text>
              {done && time !== null && <Text style={{ fontSize: 12, fontWeight: '700', color: lc.green }}>{fT(time)}</Text>}
              {!done && p === 'a' && <Text style={{ fontSize: 10, color: lc.amber }}>zacznij tutaj</Text>}
            </TouchableOpacity>
          ))}
        </Animated.View>
      </View>
    </View>
  );
}

function IntroScreen({ part, onStart, onBack, loading, dbError, fromDb }) {
  const lc = useLessonColors();

  const tagStyle    = useFadeSlideIn(0,   -10, 280);
  const hookStyle   = useFadeSlideIn(120,  22, 380);
  const statusStyle = useFadeSlideIn(280,   8, 240);
  const btnSlide    = useRef(new Animated.Value(70)).current;
  const btnOpacity  = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(btnOpacity, { toValue: 1, duration: 380, delay: 220, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
      Animated.timing(btnSlide,   { toValue: 0, duration: 380, delay: 220, useNativeDriver: true, easing: Easing.out(Easing.back(1.3)) }),
    ]).start();
  }, []);

  const handleStart = () => {
    if (loading) return;
    Animated.timing(screenOpacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => onStart());
  };

  const hooks = { a: 'Żujesz 700 razy dziennie.\nWiesz po co?', b: 'Twój żołądek mógłby strawić\nsam siebie. Prawie.' };

  return (
    <Animated.View style={{ flex: 1, backgroundColor: lc.bg0, opacity: screenOpacity }}>
      <TouchableOpacity onPress={onBack} style={{ padding: 10, margin: 16 }}>
        <Text style={{ fontSize: 22, color: lc.bone }}>←</Text>
      </TouchableOpacity>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 24 }}>
        <Animated.Text style={[{ fontSize: 10, fontWeight: '700', color: lc.green, textTransform: 'uppercase', letterSpacing: 2.5, textAlign: 'center' }, tagStyle]}>
          Układ pokarmowy · Część {part === 'a' ? '1a' : '1b'}
        </Animated.Text>
        <Animated.Text style={[{ fontSize: 30, fontWeight: '900', lineHeight: 38, textAlign: 'center', color: lc.bone }, hookStyle]}>
          {hooks[part] || ''}
        </Animated.Text>
        <Animated.View style={statusStyle}>
          {loading && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <ActivityIndicator size="small" color={lc.mut} />
              <Text style={{ fontSize: 11, color: lc.mut }}>Ładowanie lekcji…</Text>
            </View>
          )}
          {!loading && fromDb && (
            <Text style={{ fontSize: 10, color: lc.green, opacity: 0.6 }}>✓ lekcja z bazy danych</Text>
          )}
          {!loading && dbError && (
            <Text style={{ fontSize: 10, color: lc.amber, opacity: 0.7 }}>⚠ {dbError} — używam wbudowanej lekcji</Text>
          )}
        </Animated.View>
      </View>
      <Animated.View style={{
        transform: [{ translateY: btnSlide }], opacity: btnOpacity,
        backgroundColor: lc.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28,
        padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: lc.stroke,
      }}>
        <TouchableOpacity onPress={handleStart}
          style={[{ width: '100%', padding: 17, borderRadius: 20, backgroundColor: lc.green, alignItems: 'center' }, loading && { opacity: 0.4 }]}
          disabled={loading}>
          <Text style={{ fontSize: 17, fontWeight: '900', color: '#042E14' }}>Zaczynamy →</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

function OutroScreen({ part, time, score, onContinue, onBack }) {
  const lc = useLessonColors();
  const endsWithA = part?.endsWith('A');
  const nextPart  = endsWithA ? part.replace('A', 'B') : null;

  const headerStyle = useFadeSlideIn(0,   -16, 300);
  const xpStyle     = useFadeSlideIn(100,  20, 380);
  const statsStyle  = useFadeSlideIn(220,  24, 340);
  const badgeStyle  = useFadeSlideIn(340,  16, 300);
  const btnSlide    = useRef(new Animated.Value(60)).current;
  const btnOpacity  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(btnOpacity, { toValue: 1, duration: 320, delay: 400, useNativeDriver: true }),
      Animated.timing(btnSlide,   { toValue: 0, duration: 320, delay: 400, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
    ]).start();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: lc.bg0 }}>
      <Animated.View style={[{ padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, headerStyle]}>
        <TouchableOpacity onPress={onBack} style={{ padding: 10 }}>
          <Text style={{ fontSize: 22, color: lc.bone }}>←</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 10, fontWeight: '700', color: lc.green, textTransform: 'uppercase', letterSpacing: 2 }}>
          Część {part?.toLowerCase()} ukończona
        </Text>
        <View style={{ width: 44 }} />
      </Animated.View>

      <Animated.View style={[{ padding: 28, alignItems: 'center' }, xpStyle]}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: lc.green, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 8 }}>Zdobyte XP</Text>
        <Text style={{ fontSize: 80, fontWeight: '900', color: lc.green, lineHeight: 88 }}>
          {score}<Text style={{ fontSize: 20, opacity: 0.6 }}> XP</Text>
        </Text>
        <Text style={{ fontSize: 13, color: lc.mut, marginTop: 6, textAlign: 'center' }}>
          {endsWithA ? 'Świetna robota — pierwsza połowa za Tobą!' : 'Lekcja ukończona!'}
        </Text>
      </Animated.View>

      <Animated.View style={[{ flexDirection: 'row', justifyContent: 'center', gap: 14, paddingHorizontal: 16 }, statsStyle]}>
        <View style={{ alignItems: 'center', padding: 18, borderRadius: 20, backgroundColor: lc.amber + '14', borderWidth: 1, borderColor: lc.amber + '30', gap: 4 }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: lc.amber }}>{fT(time || 0)}</Text>
          <Text style={{ fontSize: 10, color: lc.mut, textTransform: 'uppercase', letterSpacing: 1 }}>Czas</Text>
        </View>
        <View style={{ alignItems: 'center', padding: 18, borderRadius: 20, backgroundColor: lc.green + '14', borderWidth: 1, borderColor: lc.green + '30', gap: 4 }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: lc.green }}>{score} XP</Text>
          <Text style={{ fontSize: 10, color: lc.mut, textTransform: 'uppercase', letterSpacing: 1 }}>Wynik</Text>
        </View>
      </Animated.View>

      {(part === '1A' || part === '1B') && (
        <Animated.View style={badgeStyle}>
          {part === '1A' && (
            <View style={{ margin: 16, padding: 16, backgroundColor: lc.green + '14', borderRadius: 16, borderWidth: 1, borderColor: lc.green + '44', alignItems: 'center' }}>
              <Text style={{ fontSize: 18, color: lc.green }}>★</Text>
              <Text style={{ fontSize: 13, fontWeight: '900', color: lc.green, marginTop: 4 }}>Odznaka odblokowana: First Step</Text>
              <Text style={{ fontSize: 12, color: lc.mut, marginTop: 2 }}>Wykonałeś pierwszy krok!</Text>
            </View>
          )}
          {part === '1B' && (
            <View style={{ margin: 16, padding: 16, backgroundColor: lc.cardHi, borderRadius: 16, borderWidth: 1, borderColor: lc.stroke, alignItems: 'center' }}>
              <Text style={{ fontSize: 18, color: '#b060ff' }}>★</Text>
              <Text style={{ fontSize: 13, fontWeight: '900', color: '#b060ff', marginTop: 4 }}>Odznaka odblokowana: First Lesson</Text>
              <Text style={{ fontSize: 12, color: lc.mut, marginTop: 2 }}>Ukończyłeś pierwszą pełną lekcję!</Text>
            </View>
          )}
        </Animated.View>
      )}

      {endsWithA && nextPart && (
        <Animated.View style={[{ marginHorizontal: 16, padding: 14, backgroundColor: lc.faint, borderRadius: 14, alignItems: 'center' }, badgeStyle]}>
          <Text style={{ fontSize: 12, color: lc.mut }}>Odblokowano</Text>
          <Text style={{ fontSize: 14, fontWeight: '800', color: lc.bone }}>Część {nextPart?.toLowerCase()} →</Text>
        </Animated.View>
      )}

      <Animated.View style={{
        marginTop: 'auto', transform: [{ translateY: btnSlide }], opacity: btnOpacity,
        backgroundColor: lc.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28,
        padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: lc.stroke,
      }}>
        <TouchableOpacity onPress={onContinue} style={{ width: '100%', padding: 17, borderRadius: 20, backgroundColor: lc.green, alignItems: 'center' }}>
          <Text style={{ fontSize: 17, fontWeight: '900', color: '#042E14' }}>Wróć do mapy →</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const SUPPORTED = new Set(['IDENTIFY','TAP','FUNC1','ORD','ELIM','MATCH','FUNC3','WRITE']);

export default function LessonScreen({ navigation, route }) {
  const lc = useLessonColors();
  const chapterNumber = route?.params?.chapterNumber ?? 1;
  const initialPart   = route?.params?.part ?? '1A';

  const [screen, setScreen] = useState('intro');
  const [part, setPart] = useState(initialPart);
  const [queue, setQueue] = useState([]);
  const queueRef = useRef([]);
  const [qIdx, setQIdx] = useState(0);
  const qIdxRef = useRef(0);
  const [fixedTotal, setFixedTotal] = useState(0);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [streak, setStreak] = useState(0);
  const [startTs, setStartTs] = useState(null);
  const [lessonDone, setLessonDone] = useState(false);
  const [saveError,  setSaveError]  = useState(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const [exercises, setExercises] = useState(null);
  const [dbError, setDbError]     = useState(null);
  const { saveLessonComplete } = useProfile();

  // Exercise fade+slide animation
  const exOpacity = useRef(new Animated.Value(1)).current;
  const exSlide   = useRef(new Animated.Value(0)).current;

  // Playing area fade-in on screen switch
  const playingOpacity = useRef(new Animated.Value(0)).current;

  // Overlay animations
  const doneSlide = useRef(new Animated.Value(280)).current;
  const exitSlide = useRef(new Animated.Value(320)).current;
  const exitBg    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (screen !== 'playing') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setConfirmExit(true);
      return true;
    });
    return () => sub.remove();
  }, [screen]);

  useEffect(() => {
    let cancelled = false;
    setExercises(null);
    setDbError(null);

    const fallback = (msg) => {
      if (cancelled) return;
      setDbError(msg);
      setExercises(BASE_L1A);
    };

    const timer = setTimeout(() => fallback('Timeout ładowania — używam wbudowanej lekcji'), 7000);

    supabase
      .from('lessons_v3')
      .select('content')
      .eq('chapter_number', chapterNumber)
      .eq('part', part)
      .order('id', { ascending: true })
      .limit(1)
      .then(({ data, error }) => {
        clearTimeout(timer);
        if (cancelled) return;
        if (error) { fallback(error.message); return; }
        if (!data || data.length === 0) { fallback(`Brak lekcji ch=${chapterNumber} part=${part}`); return; }
        let raw;
        try {
          raw = typeof data[0].content === 'string'
            ? JSON.parse(data[0].content)
            : data[0].content;
        } catch (e) {
          fallback('Błąd parsowania lekcji — używam wbudowanej');
          return;
        }
        const filtered = Array.isArray(raw) ? raw.filter(e => SUPPORTED.has(e.t)) : [];
        if (filtered.length === 0) {
          fallback('Brak ćwiczeń — używam wbudowanej lekcji');
        } else {
          setExercises(filtered);
        }
      })
      .catch(e => { clearTimeout(timer); fallback(e?.message ?? String(e)); });

    return () => { cancelled = true; clearTimeout(timer); };
  }, [chapterNumber, part]);

  // Animate exercise in on every step
  useEffect(() => {
    if (screen !== 'playing') return;
    exOpacity.setValue(0);
    exSlide.setValue(18);
    Animated.parallel([
      Animated.timing(exOpacity, { toValue: 1, duration: 220, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
      Animated.timing(exSlide,   { toValue: 0, duration: 220, useNativeDriver: true, easing: Easing.out(Easing.quad) }),
    ]).start();
  }, [qIdx, screen]);

  // Fade in playing area
  useEffect(() => {
    if (screen !== 'playing') return;
    playingOpacity.setValue(0);
    Animated.timing(playingOpacity, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [screen]);

  // Slide up lessonDone sheet
  useEffect(() => {
    if (lessonDone) {
      doneSlide.setValue(280);
      Animated.spring(doneSlide, { toValue: 0, tension: 260, friction: 22, useNativeDriver: true }).start();
    }
  }, [lessonDone]);

  // Slide up / fade confirmExit overlay
  useEffect(() => {
    if (confirmExit) {
      exitSlide.setValue(320);
      exitBg.setValue(0);
      Animated.parallel([
        Animated.spring(exitSlide, { toValue: 0, tension: 260, friction: 22, useNativeDriver: true }),
        Animated.timing(exitBg,    { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [confirmExit]);

  const beginPlaying = () => {
    const q = [...exercises];
    queueRef.current = q;
    qIdxRef.current  = 0;
    setQueue(q); setQIdx(0); setFixedTotal(exercises.length);
    setScore(0); scoreRef.current = 0;
    setStreak(0); setStartTs(Date.now()); setLessonDone(false); setScreen('playing');
  };

  const currentEx = queueRef.current[qIdxRef.current];

  const handleDone = ok => {
    if (ok) {
      scoreRef.current += 2;
      setScore(scoreRef.current);
      setStreak(s => s + 1);
    } else {
      scoreRef.current = Math.max(0, scoreRef.current - 1);
      setScore(scoreRef.current);
      setStreak(0);
      const newQ = [...queueRef.current, { ...currentEx }];
      queueRef.current = newQ;
      setQueue(newQ);
    }
    // Fade out current exercise, then advance
    Animated.timing(exOpacity, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => advance());
  };

  const [elapsedTime, setElapsedTime] = useState(0);

  const advance = () => {
    const nextIdx = qIdxRef.current + 1;
    if (nextIdx < queueRef.current.length) {
      qIdxRef.current = nextIdx;
      setQIdx(nextIdx);
    } else {
      const el = Math.round((Date.now() - startTs) / 1000);
      setElapsedTime(el);
      playWin();
      saveLessonComplete(`${chapterNumber}:${part}`, scoreRef.current)
        .catch(e => setSaveError(e?.message ?? String(e)));
      setLessonDone(true);
    }
  };

  const goToOutro = () => {
    setLessonDone(false);
    setScreen('outro');
  };

  if (screen === 'intro') return (
    <IntroScreen
      part={part}
      onStart={beginPlaying}
      onBack={() => navigation.goBack()}
      loading={exercises === null}
      dbError={dbError}
      fromDb={!dbError && exercises !== null}
    />
  );
  if (screen === 'outro') return (
    <OutroScreen
      part={part}
      time={elapsedTime}
      score={score}
      onBack={() => navigation.goBack()}
      onContinue={() => navigation.popToTop()}
    />
  );
  if (!currentEx) return (
    <View style={{ flex: 1, backgroundColor: lc.bg0, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color={lc.green} />
      <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 24, padding: 12 }}>
        <Text style={{ color: lc.mut, fontSize: 13 }}>← Wróć</Text>
      </TouchableOpacity>
    </View>
  );

  const prompt = currentEx.p || (currentEx.t === 'IDENTIFY' ? 'Co to jest?' : '');

  return (
    <Animated.View style={{ flex: 1, backgroundColor: lc.bg0, opacity: playingOpacity }}>
      <TopBar progress={qIdx / fixedTotal} streak={streak} onBack={() => setConfirmExit(true)} score={score} />
      <Animated.View style={{ flex: 1, opacity: exOpacity, transform: [{ translateY: exSlide }] }}>
        {currentEx.t === 'IDENTIFY' && <IdentifyEx ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'TAP'      && <TapEx      ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'FUNC1'    && <Func1Ex    ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'ORD'      && <OrdEx      ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'ELIM'     && <ElimEx     ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'MATCH'    && <MatchEx    ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'FUNC3'    && <Func3Ex    ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'WRITE'    && <WriteEx    ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
      </Animated.View>

      {confirmExit && (
        <Animated.View style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          justifyContent: 'flex-end',
          backgroundColor: exitBg.interpolate({ inputRange: [0, 1], outputRange: ['rgba(0,0,0,0)', 'rgba(0,0,0,0.6)'] }),
        }}>
          <Animated.View style={{
            transform: [{ translateY: exitSlide }],
            backgroundColor: lc.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28,
            padding: 28, paddingBottom: 44, borderWidth: 1, borderColor: lc.stroke,
          }}>
            <Text style={{ fontSize: 18, fontWeight: '900', color: lc.bone, textAlign: 'center', marginBottom: 8 }}>Wyjść z lekcji?</Text>
            <Text style={{ fontSize: 13, color: lc.mut, textAlign: 'center', marginBottom: 24 }}>Postęp tej sesji zostanie utracony.</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity onPress={() => setConfirmExit(false)}
                style={{ flex: 1, padding: 15, borderRadius: 16, backgroundColor: lc.card, borderWidth: 1, borderColor: lc.stroke, alignItems: 'center' }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: lc.bone }}>Zostań</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.goBack()}
                style={{ flex: 1, padding: 15, borderRadius: 16, backgroundColor: lc.red, alignItems: 'center' }}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: '#fff' }}>Wyjdź</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </Animated.View>
      )}

      {lessonDone && (
        <Animated.View style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          transform: [{ translateY: doneSlide }],
          backgroundColor: lc.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28,
          padding: 32, paddingBottom: 48, borderWidth: 1, borderColor: lc.stroke, alignItems: 'center',
        }}>
          <Text style={{ fontSize: 24, fontWeight: '900', color: lc.green, marginBottom: 4 }}>Lekcja ukończona!</Text>
          <Text style={{ fontSize: 14, color: lc.mut, marginBottom: 24 }}>Zdobyłeś {scoreRef.current} XP</Text>
          {saveError ? (
            <Text style={{ fontSize: 12, color: lc.red, marginBottom: 16, textAlign: 'center' }}>{saveError}</Text>
          ) : null}
          <TouchableOpacity style={{ width: '100%', padding: 17, borderRadius: 20, backgroundColor: lc.green, alignItems: 'center' }} onPress={goToOutro}>
            <Text style={{ fontSize: 17, fontWeight: '900', color: '#042E14' }}>Zobacz wyniki →</Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </Animated.View>
  );
}
