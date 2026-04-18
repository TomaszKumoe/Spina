import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, BackHandler } from 'react-native';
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

function TopBar({ progress, streak, onBack, score }) {
  const lc = useLessonColors();
  return (
    <View style={{ paddingHorizontal: 18, paddingTop: 52, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <TouchableOpacity onPress={onBack} style={{ padding: 10 }}>
        <Text style={{ fontSize: 22, color: lc.bone }}>←</Text>
      </TouchableOpacity>
      <View style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: lc.faint, overflow: 'hidden' }}>
        <View style={{ height: '100%', borderRadius: 3, backgroundColor: lc.green, width: `${Math.max(4, progress * 100)}%` }} />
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
  return (
    <View style={{ flex: 1, backgroundColor: lc.bg0 }}>
      <TouchableOpacity onPress={onBack} style={{ padding: 10, margin: 16 }}>
        <Text style={{ fontSize: 22, color: lc.bone }}>←</Text>
      </TouchableOpacity>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 36, padding: 28 }}>
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 10, fontWeight: '700', color: lc.green, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 8 }}>Lekcja 1</Text>
          <Text style={{ fontSize: 26, fontWeight: '900', color: lc.bone }}>Układ pokarmowy</Text>
          <Text style={{ fontSize: 13, color: lc.mut, marginTop: 5 }}>Usta · Przełyk · Żołądek</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 28, alignItems: 'center' }}>
          {[
            { p: 'a', label: 'Część 1a', sub: 'Usta · Przełyk', done: doneA, time: timeA, active: true, onSel: onSelectA },
            { p: 'b', label: 'Część 1b', sub: 'Żołądek', done: false, time: null, active: doneA, onSel: onSelectB },
          ].map(({ p, label, sub, done, time, active, onSel }) => (
            <TouchableOpacity key={p} onPress={active ? onSel : undefined}
              style={{ alignItems: 'center', gap: 10, opacity: active ? 1 : 0.3 }}>
              <View style={{ width: 88, height: 88, borderRadius: 44, borderWidth: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: lc.card, borderColor: done ? lc.green : p === 'a' ? lc.amber : lc.blue }}>
                <Text style={{ fontSize: 24, color: done ? lc.green : active ? (p === 'a' ? lc.amber : lc.blue) : lc.faint }}>★</Text>
              </View>
              <Text style={{ fontSize: 13, fontWeight: '800', color: active ? lc.bone : lc.mut }}>{label}</Text>
              <Text style={{ fontSize: 11, color: lc.mut }}>{sub}</Text>
              {done && time !== null && <Text style={{ fontSize: 12, fontWeight: '700', color: lc.green }}>{fT(time)}</Text>}
              {!done && p === 'a' && <Text style={{ fontSize: 10, color: lc.amber }}>zacznij tutaj</Text>}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
}

function IntroScreen({ part, onStart, onBack, loading, dbError, fromDb }) {
  const lc = useLessonColors();
  const hooks = { a: 'Żujesz 700 razy dziennie.\nWiesz po co?', b: 'Twój żołądek mógłby strawić\nsam siebie. Prawie.' };
  return (
    <View style={{ flex: 1, backgroundColor: lc.bg0 }}>
      <TouchableOpacity onPress={onBack} style={{ padding: 10, margin: 16 }}>
        <Text style={{ fontSize: 22, color: lc.bone }}>←</Text>
      </TouchableOpacity>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 24 }}>
        <Text style={{ fontSize: 10, fontWeight: '700', color: lc.green, textTransform: 'uppercase', letterSpacing: 2.5, textAlign: 'center' }}>
          Układ pokarmowy · Część {part === 'a' ? '1a' : '1b'}
        </Text>
        <Text style={{ fontSize: 30, fontWeight: '900', lineHeight: 38, textAlign: 'center', color: lc.bone }}>{hooks[part] || ''}</Text>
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
      </View>
      <View style={{ backgroundColor: lc.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: lc.stroke }}>
        <TouchableOpacity onPress={onStart} style={[{ width: '100%', padding: 17, borderRadius: 20, backgroundColor: lc.green, alignItems: 'center' }, loading && { opacity: 0.4 }]} disabled={loading}>
          <Text style={{ fontSize: 17, fontWeight: '900', color: '#042E14' }}>Zaczynamy →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function OutroScreen({ part, time, score, onContinue, onBack }) {
  const lc = useLessonColors();
  const endsWithA  = part?.endsWith('A');
  const nextPart   = endsWithA ? part.replace('A', 'B') : null;

  return (
    <View style={{ flex: 1, backgroundColor: lc.bg0 }}>
      <View style={{ padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <TouchableOpacity onPress={onBack} style={{ padding: 10 }}>
          <Text style={{ fontSize: 22, color: lc.bone }}>←</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 10, fontWeight: '700', color: lc.green, textTransform: 'uppercase', letterSpacing: 2 }}>
          Część {part?.toLowerCase()} ukończona
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <View style={{ padding: 28, alignItems: 'center' }}>
        <Text style={{ fontSize: 11, fontWeight: '700', color: lc.green, textTransform: 'uppercase', letterSpacing: 2.5, marginBottom: 8 }}>Zdobyte XP</Text>
        <Text style={{ fontSize: 80, fontWeight: '900', color: lc.green, lineHeight: 88 }}>
          {score}<Text style={{ fontSize: 20, opacity: 0.6 }}> XP</Text>
        </Text>
        <Text style={{ fontSize: 13, color: lc.mut, marginTop: 6, textAlign: 'center' }}>
          {endsWithA ? 'Świetna robota — pierwsza połowa za Tobą!' : 'Lekcja ukończona!'}
        </Text>
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 14, paddingHorizontal: 16 }}>
        <View style={{ alignItems: 'center', padding: 18, borderRadius: 20, backgroundColor: lc.amber + '14', borderWidth: 1, borderColor: lc.amber + '30', gap: 4 }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: lc.amber }}>{fT(time || 0)}</Text>
          <Text style={{ fontSize: 10, color: lc.mut, textTransform: 'uppercase', letterSpacing: 1 }}>Czas</Text>
        </View>
        <View style={{ alignItems: 'center', padding: 18, borderRadius: 20, backgroundColor: lc.blue + '14', borderWidth: 1, borderColor: lc.blue + '30', gap: 4 }}>
          <Text style={{ fontSize: 20, fontWeight: '900', color: lc.blue }}>{score} XP</Text>
          <Text style={{ fontSize: 10, color: lc.mut, textTransform: 'uppercase', letterSpacing: 1 }}>Wynik</Text>
        </View>
      </View>

      {part === '1A' && (
        <View style={{ margin: 16, padding: 16, backgroundColor: lc.blue + '14', borderRadius: 16, borderWidth: 1, borderColor: lc.blue + '44', alignItems: 'center' }}>
          <Text style={{ fontSize: 18, color: lc.blue }}>★</Text>
          <Text style={{ fontSize: 13, fontWeight: '900', color: lc.blue, marginTop: 4 }}>Odznaka odblokowana: First Step</Text>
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

      {endsWithA && nextPart && (
        <View style={{ marginHorizontal: 16, padding: 14, backgroundColor: lc.faint, borderRadius: 14, alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: lc.mut }}>Odblokowano</Text>
          <Text style={{ fontSize: 14, fontWeight: '800', color: lc.bone }}>Część {nextPart?.toLowerCase()} →</Text>
        </View>
      )}

      <View style={{ marginTop: 'auto', backgroundColor: lc.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, borderWidth: 1, borderColor: lc.stroke }}>
        <TouchableOpacity onPress={onContinue} style={{ width: '100%', padding: 17, borderRadius: 20, backgroundColor: lc.green, alignItems: 'center' }}>
          <Text style={{ fontSize: 17, fontWeight: '900', color: '#042E14' }}>Wróć do mapy →</Text>
        </TouchableOpacity>
      </View>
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
    advance();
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
      saveLessonComplete(part, scoreRef.current)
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
    <View style={{ flex: 1, backgroundColor: lc.bg0 }}>
      <TopBar progress={qIdx / fixedTotal} streak={streak} onBack={() => setConfirmExit(true)} score={score} />
      <View style={{ flex: 1 }}>
        {currentEx.t === 'IDENTIFY' && <IdentifyEx ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'TAP'      && <TapEx      ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'FUNC1'    && <Func1Ex    ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'ORD'      && <OrdEx      ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'ELIM'     && <ElimEx     ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'MATCH'    && <MatchEx    ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'FUNC3'    && <Func3Ex    ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
        {currentEx.t === 'WRITE'    && <WriteEx    ex={currentEx} onDone={handleDone} prompt={prompt} key={`${part}-${qIdx}`} />}
      </View>
      {confirmExit && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: lc.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: 44, borderWidth: 1, borderColor: lc.stroke }}>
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
          </View>
        </View>
      )}
      {lessonDone && (
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: lc.bg2, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 32, paddingBottom: 48, borderWidth: 1, borderColor: lc.stroke, alignItems: 'center' }}>
          <Text style={{ fontSize: 24, fontWeight: '900', color: lc.green, marginBottom: 4 }}>Lekcja ukończona!</Text>
          <Text style={{ fontSize: 14, color: lc.mut, marginBottom: 24 }}>Zdobyłeś {scoreRef.current} XP</Text>
          {saveError ? (
            <Text style={{ fontSize: 12, color: lc.red, marginBottom: 16, textAlign: 'center' }}>{saveError}</Text>
          ) : null}
          <TouchableOpacity style={{ width: '100%', padding: 17, borderRadius: 20, backgroundColor: lc.green, alignItems: 'center' }} onPress={goToOutro}>
            <Text style={{ fontSize: 17, fontWeight: '900', color: '#042E14' }}>Zobacz wyniki →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
