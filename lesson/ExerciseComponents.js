import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  TextInput, ScrollView, Image, Pressable,
} from 'react-native';
import { useLessonColors, lev } from './lessonTheme';
import { ORGAN_POS, ORGAN_SIZE, resolveTapOrgan, organImgUrl } from '../lib/organPositions';
import { playOk, playNo } from './lessonAudio';

const BODY_URL = 'https://srxnyexprlymtmorknan.supabase.co/storage/v1/object/public/illustrations/body_full.png';

const ORGAN_POOL = ['Usta', 'Przełyk', 'Żołądek', 'Jelito cienkie', 'Jelito grube', 'Wątroba', 'Trzustka', 'Ślinianki'];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Feedback bar ─────────────────────────────────────────────────────────────

function FeedbackBar({ ok, why, onNext }) {
  const lc = useLessonColors();
  useEffect(() => { ok ? playOk() : playNo(); }, []);
  return (
    <View style={[fb.bar, { backgroundColor: ok ? lc.gDk : '#6B0000' }]}>
      <Text style={fb.icon}>{ok ? '✓' : '✗'}</Text>
      <View style={{ flex: 1 }}>
        <Text style={fb.label}>{ok ? 'Dobrze!' : 'Błąd'}</Text>
        {why ? <Text style={fb.why}>{why}</Text> : null}
      </View>
      <TouchableOpacity onPress={onNext} style={fb.nextBtn}>
        <Text style={fb.nextTxt}>Dalej →</Text>
      </TouchableOpacity>
    </View>
  );
}

const fb = StyleSheet.create({
  bar:     { borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon:    { fontSize: 22, color: '#fff', fontWeight: '900' },
  label:   { fontSize: 14, fontWeight: '800', color: '#fff' },
  why:     { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 3 },
  nextBtn: { backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 14 },
  nextTxt: { fontSize: 13, fontWeight: '800', color: '#fff' },
});

// ── Shared layout pieces ──────────────────────────────────────────────────────

function TopZone({ children }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}>
      {children}
    </View>
  );
}

function BottomZone({ lc, children }) {
  return (
    <View style={{ padding: 16, paddingBottom: 36, gap: 10, borderTopWidth: 1, borderTopColor: lc.stroke, backgroundColor: lc.bg1 }}>
      {children}
    </View>
  );
}

function PromptText({ text, lc }) {
  if (!text) return null;
  return <Text style={{ fontSize: 20, fontWeight: '800', lineHeight: 28, color: lc.bone, textAlign: 'center' }}>{text}</Text>;
}

// ── IdentifyEx ────────────────────────────────────────────────────────────────

export function IdentifyEx({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const hasChoice = ex.ok && ex.no && ex.no.length > 0;
  const [options] = useState(() => hasChoice ? shuffle([ex.ok, ...ex.no]) : []);
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;
  const imgUrl = ex.img || null;

  if (!hasChoice) {
    return (
      <View style={{ flex: 1 }}>
        <TopZone>
          {imgUrl && <Image source={{ uri: imgUrl }} style={{ width: 220, height: 220, borderRadius: 20 }} resizeMode="contain" />}
          <Text style={{ fontSize: 32, fontWeight: '900', color: lc.bone, textAlign: 'center' }}>{ex.w}</Text>
          {prompt ? <Text style={{ fontSize: 14, color: lc.mut, textAlign: 'center', lineHeight: 22 }}>{prompt}</Text> : null}
        </TopZone>
        <BottomZone lc={lc}>
          <TouchableOpacity style={{ backgroundColor: lc.green, borderRadius: 14, padding: 15, alignItems: 'center' }} onPress={() => onDone(true)}>
            <Text style={{ fontSize: 15, fontWeight: '900', color: '#042E14' }}>Wiem to →</Text>
          </TouchableOpacity>
        </BottomZone>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <TopZone>
        {imgUrl && <Image source={{ uri: imgUrl }} style={{ width: 220, height: 220, borderRadius: 20 }} resizeMode="contain" />}
        <PromptText text={prompt} lc={lc} />
      </TopZone>
      <BottomZone lc={lc}>
        {options.map(opt => {
          const isCorrect = opt === ex.ok;
          const isWrong   = answered && picked === opt && !isCorrect;
          return (
            <TouchableOpacity
              key={opt}
              style={[
                { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: lc.cardHi, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: lc.stroke },
                answered && isCorrect ? { borderColor: lc.green, backgroundColor: lc.green + '18' } : null,
                isWrong ? { borderColor: lc.red, backgroundColor: lc.red + '18' } : null,
              ]}
              onPress={() => { if (!answered) setPicked(opt); }}
              disabled={answered}
            >
              <Text style={[
                { fontSize: 14, fontWeight: '700', color: lc.bone, flexShrink: 1 },
                answered && isCorrect ? { color: lc.green } : null,
                isWrong ? { color: lc.red } : null,
              ]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
        {answered && <FeedbackBar ok={picked === ex.ok} onNext={() => onDone(picked === ex.ok)} />}
      </BottomZone>
    </View>
  );
}

// ── TapEx ─────────────────────────────────────────────────────────────────────

const BODY_W = 220;
const BODY_H = Math.round(220 * 1134 / 500);

function pickDistractors(targetKey, count = 2) {
  const all = Object.keys(ORGAN_POS).filter(k => k !== targetKey);
  return shuffle(all).slice(0, count);
}

export function TapEx({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const targetKey   = resolveTapOrgan(ex);
  const hasPosition = !!(targetKey && ORGAN_POS[targetKey]);

  const [organs] = useState(() => {
    if (!hasPosition) return null;
    const distractors = pickDistractors(targetKey, 2);
    return shuffle([targetKey, ...distractors]);
  });

  const [picked, setPicked] = useState(null);
  const [result, setResult] = useState(null);
  const answered = result !== null;

  if (!hasPosition || !organs) {
    return <TapExFallback ex={ex} onDone={onDone} prompt={prompt} />;
  }

  function handleTap(key) {
    if (answered) return;
    setPicked(key);
    setResult(key === targetKey ? 'ok' : 'no');
  }

  return (
    <View style={{ flex: 1 }}>
      <TopZone>
        <PromptText text={prompt} lc={lc} />
        <View style={{ width: BODY_W, height: BODY_H, position: 'relative' }}>
          <Image source={{ uri: BODY_URL }} style={{ width: BODY_W, height: BODY_H }} resizeMode="contain" />
          {organs.map(key => {
            const pos  = ORGAN_POS[key];
            if (!pos) return null;
            const cx       = pos.x * BODY_W;
            const cy       = pos.y * BODY_H;
            const sizeFrac = ORGAN_SIZE[key] ?? 0.20;
            const orgW     = Math.round(sizeFrac * BODY_W);
            const orgH     = Math.round(orgW * 0.75);
            const isTarget  = key === targetKey;
            const isPicked  = answered && key === picked;
            const showRight = answered && isTarget;

            let borderColor = 'transparent';
            if (!answered)                          borderColor = isTarget ? '#ffffff33' : '#ffffff22';
            if (isPicked   && result === 'ok')      borderColor = lc.green;
            if (isPicked   && result === 'no')      borderColor = lc.red;
            if (showRight  && result === 'no')      borderColor = lc.green;

            return (
              <Pressable
                key={key}
                onPress={() => handleTap(key)}
                disabled={answered}
                style={{
                  position: 'absolute',
                  left: cx - orgW / 2, top: cy - orgH / 2,
                  width: orgW, height: orgH,
                  borderWidth: answered ? 2 : 0,
                  borderColor, borderRadius: 4,
                }}
              >
                <Image source={{ uri: organImgUrl(key) }} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
              </Pressable>
            );
          })}
        </View>
      </TopZone>
      {answered && (
        <BottomZone lc={lc}>
          <FeedbackBar
            ok={result === 'ok'}
            why={result === 'no' ? `Prawidłowa odpowiedź: ${targetKey.replace(/_/g,' ')}` : null}
            onNext={() => onDone(result === 'ok')}
          />
        </BottomZone>
      )}
    </View>
  );
}

function TapExFallback({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const tgt = ex.ok ?? '';
  const [picked, setPicked] = useState(null);
  const answered = picked !== null;
  const [options] = useState(() => {
    const pool = ORGAN_POOL.filter(n => n !== tgt);
    return shuffle([tgt, ...shuffle(pool).slice(0, 2)]);
  });
  return (
    <View style={{ flex: 1 }}>
      <TopZone>
        <PromptText text={prompt} lc={lc} />
      </TopZone>
      <BottomZone lc={lc}>
        {options.map(opt => {
          const isCorrect = opt === tgt;
          const isWrong   = answered && picked === opt && !isCorrect;
          return (
            <TouchableOpacity key={opt}
              style={[
                { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: lc.cardHi, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: lc.stroke },
                answered && isCorrect ? { borderColor: lc.green, backgroundColor: lc.green + '18' } : null,
                isWrong ? { borderColor: lc.red, backgroundColor: lc.red + '18' } : null,
              ]}
              onPress={() => { if (!answered) setPicked(opt); }}
              disabled={answered}
            >
              <Text style={[
                { fontSize: 14, fontWeight: '700', color: lc.bone, flexShrink: 1 },
                answered && isCorrect ? { color: lc.green } : null,
                isWrong ? { color: lc.red } : null,
              ]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
        {answered && (
          <FeedbackBar ok={picked === tgt}
            why={picked !== tgt ? `Prawidłowa odpowiedź: ${tgt}` : null}
            onNext={() => onDone(picked === tgt)} />
        )}
      </BottomZone>
    </View>
  );
}

// ── Func1Ex ───────────────────────────────────────────────────────────────────

export function Func1Ex({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const [options] = useState(() => shuffle([ex.ok, ...ex.no]));
  const [picked, setPicked] = useState(null);
  const imgUrl   = ex.img || null;
  const answered = picked !== null;

  function pick(opt) { if (picked) return; setPicked(opt); }

  return (
    <View style={{ flex: 1 }}>
      <TopZone>
        {imgUrl && <Image source={{ uri: imgUrl }} style={{ width: 220, height: 220, borderRadius: 20 }} resizeMode="contain" />}
        <PromptText text={prompt} lc={lc} />
      </TopZone>
      <BottomZone lc={lc}>
        {options.map(opt => {
          const isCorrect = opt === ex.ok;
          const isWrong   = answered && picked === opt && !isCorrect;
          return (
            <TouchableOpacity key={opt}
              style={[
                { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: lc.cardHi, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: lc.stroke },
                answered && isCorrect ? { borderColor: lc.green, backgroundColor: lc.green + '18' } : null,
                isWrong ? { borderColor: lc.red, backgroundColor: lc.red + '18' } : null,
              ]}
              onPress={() => pick(opt)} disabled={!!picked}
            >
              <Text style={[
                { fontSize: 14, fontWeight: '700', color: lc.bone, flexShrink: 1 },
                answered && isCorrect ? { color: lc.green } : null,
                isWrong ? { color: lc.red } : null,
              ]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
        {answered && (
          <FeedbackBar ok={picked === ex.ok} why={picked !== ex.ok ? ex.why : null} onNext={() => onDone(picked === ex.ok)} />
        )}
      </BottomZone>
    </View>
  );
}

// ── OrdEx ─────────────────────────────────────────────────────────────────────

export function OrdEx({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const [remaining, setRemaining] = useState(() => shuffle([...ex.items]));
  const [built, setBuilt]         = useState([]);
  const [result, setResult]       = useState(null);

  function tap(item) {
    if (result) return;
    const next = [...built, item];
    setBuilt(next);
    setRemaining(r => r.filter(i => i !== item));
    if (next.length === ex.ok.length) {
      setResult(next.every((v, i) => v === ex.ok[i]) ? 'ok' : 'no');
    }
  }

  function reset() {
    setBuilt([]); setRemaining(shuffle([...ex.items])); setResult(null);
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <PromptText text={prompt} lc={lc} />
      </View>
      <View style={{ flex: 1, padding: 20, justifyContent: 'center', gap: 16 }}>
        <View style={{ borderWidth: 1, borderColor: lc.stroke, borderRadius: 14, padding: 12,
          flexDirection: 'row', flexWrap: 'wrap', gap: 8, minHeight: 52, alignItems: 'center' }}>
          {built.length === 0
            ? <Text style={{ color: lc.mut, fontSize: 12 }}>Ułóż kolejność poniżej…</Text>
            : built.map((item, i) => (
              <View key={i} style={{ borderWidth: 1.5, borderColor: lc.blue, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: lc.blue }}>{i + 1}. {item}</Text>
              </View>
            ))
          }
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {remaining.map(item => (
            <TouchableOpacity key={item}
              style={{ borderWidth: 1.5, borderColor: lc.mut, borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14 }}
              onPress={() => tap(item)}>
              <Text style={{ fontSize: 13, fontWeight: '700', color: lc.bone }}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      {result && (
        <BottomZone lc={lc}>
          <FeedbackBar
            ok={result === 'ok'}
            why={result === 'no' ? `Kolejność: ${ex.ok.join(' → ')}` : null}
            onNext={() => { if (result === 'ok') { onDone(true); } else { reset(); onDone(false); } }}
          />
        </BottomZone>
      )}
    </View>
  );
}

// ── ElimEx ────────────────────────────────────────────────────────────────────

export function ElimEx({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const [options] = useState(() => shuffle([ex.ok, ...ex.no]));
  const [picked, setPicked] = useState(null);
  const imgUrl   = ex.img || organImgUrl(ex.ok);
  const answered = picked !== null;

  function pick(opt) { if (picked) return; setPicked(opt); }

  return (
    <View style={{ flex: 1 }}>
      <TopZone>
        {imgUrl && <Image source={{ uri: imgUrl }} style={{ width: 220, height: 220, borderRadius: 20 }} resizeMode="contain" />}
        <PromptText text={prompt} lc={lc} />
      </TopZone>
      <BottomZone lc={lc}>
        {options.map(opt => {
          const isCorrect = opt === ex.ok;
          const isWrong   = answered && picked === opt && !isCorrect;
          return (
            <TouchableOpacity key={opt}
              style={[
                { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: lc.cardHi, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: lc.stroke },
                answered && isCorrect ? { borderColor: lc.green, backgroundColor: lc.green + '18' } : null,
                isWrong ? { borderColor: lc.red, backgroundColor: lc.red + '18' } : null,
              ]}
              onPress={() => pick(opt)} disabled={!!picked}
            >
              <Text style={[
                { fontSize: 14, fontWeight: '700', color: lc.bone, flex: 1 },
                answered && isCorrect ? { color: lc.green } : null,
                isWrong               ? { color: lc.red }   : null,
              ]}>
                {opt}
              </Text>
            </TouchableOpacity>
          );
        })}
        {answered && (
          <FeedbackBar ok={picked === ex.ok} why={ex.why} onNext={() => onDone(picked === ex.ok)} />
        )}
      </BottomZone>
    </View>
  );
}

// ── MatchEx ───────────────────────────────────────────────────────────────────

export function MatchEx({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const [leftSel, setLeftSel]   = useState(null);
  const [rightSel, setRightSel] = useState(null);
  const [matched, setMatched]   = useState([]);
  const [wrong, setWrong]       = useState(false);
  const [pairs] = useState(() => ({
    left:  shuffle([...ex.pairs]),
    right: shuffle([...ex.pairs]),
  }));

  useEffect(() => {
    if (leftSel && rightSel) {
      if (leftSel === rightSel) {
        playOk();
        const next = [...matched, leftSel];
        setMatched(next);
        setLeftSel(null); setRightSel(null);
        if (next.length === ex.pairs.length) setTimeout(() => onDone(true), 400);
      } else {
        playNo();
        setWrong(true);
        setTimeout(() => { setLeftSel(null); setRightSel(null); setWrong(false); onDone(false); }, 900);
      }
    }
  }, [leftSel, rightSel]);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
        <PromptText text={prompt} lc={lc} />
      </View>
      <View style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, gap: 10 }}>
            {pairs.left.map(name => {
              const done = matched.includes(name);
              const sel  = leftSel === name;
              return (
                <TouchableOpacity key={name}
                  style={[
                    { borderWidth: 1.5, borderColor: lc.stroke, borderRadius: 14, padding: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: lc.cardHi },
                    sel  ? { borderColor: lc.blue,  backgroundColor: lc.blue  + '18' } : null,
                    done ? { borderColor: lc.green, backgroundColor: lc.green + '18', opacity: 0.6 } : null,
                  ]}
                  onPress={() => { if (!done && !wrong) setLeftSel(name); }}
                  disabled={done || wrong}
                >
                  <Text style={[{ fontSize: 14, fontWeight: '700', color: lc.bone, flexShrink: 1 }, done ? { color: lc.green } : null]}>{name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ flex: 1, gap: 10 }}>
            {pairs.right.map(name => {
              const done = matched.includes(name);
              const sel  = rightSel === name;
              return (
                <TouchableOpacity key={name}
                  style={[
                    { borderWidth: 1.5, borderColor: lc.stroke, borderRadius: 14, padding: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: lc.cardHi },
                    sel  ? { borderColor: lc.blue,  backgroundColor: lc.blue  + '18' } : null,
                    done ? { borderColor: lc.green, backgroundColor: lc.green + '18', opacity: 0.6 } : null,
                  ]}
                  onPress={() => { if (!done && !wrong) setRightSel(name); }}
                  disabled={done || wrong}
                >
                  <Text style={[{ fontSize: 14, fontWeight: '700', color: lc.bone, flexShrink: 1 }, done ? { color: lc.green } : null]}>{name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

// ── Func3Ex ───────────────────────────────────────────────────────────────────

export function Func3Ex({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const organs    = ex.data.map(d => d.o);
  const functions = ex.data.map(d => d.f);
  const [shuffledFuncs] = useState(() => shuffle([...functions]));
  const [orgSel, setOrgSel]      = useState(null);
  const [assignments, setAssign] = useState({});
  const [wrong, setWrong]        = useState(null);

  function pickOrgan(org) {
    if (assignments[org]) return;
    setOrgSel(org);
  }

  function pickFunc(fn) {
    if (!orgSel) return;
    const correct = ex.data.find(d => d.o === orgSel)?.f;
    if (fn === correct) {
      playOk();
      const next = { ...assignments, [orgSel]: fn };
      setAssign(next);
      setOrgSel(null);
      if (Object.keys(next).length === organs.length) setTimeout(() => onDone(true), 400);
    } else {
      playNo();
      setWrong(orgSel);
      setTimeout(() => { setOrgSel(null); setWrong(null); onDone(false); }, 900);
    }
  }

  const assignedFuncs = Object.values(assignments);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 }}>
        <PromptText text={prompt} lc={lc} />
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 10 }}>
        {organs.map(org => {
          const assigned = assignments[org];
          const isSel    = orgSel === org;
          const isWrong  = wrong === org;
          return (
            <TouchableOpacity key={org}
              style={[
                { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: lc.cardHi, borderRadius: 14, padding: 12, borderWidth: 1.5, borderColor: lc.stroke },
                isSel    ? { borderColor: lc.blue,  backgroundColor: lc.blue  + '18' } : null,
                isWrong  ? { borderColor: lc.red,   backgroundColor: lc.red   + '18' } : null,
                assigned ? { borderColor: lc.green, backgroundColor: lc.green + '18', opacity: 0.6 } : null,
              ]}
              onPress={() => pickOrgan(org)}
              disabled={!!assigned}
            >
              <View style={{ flex: 1 }}>
                <Text style={[{ fontSize: 14, fontWeight: '700', color: lc.bone, flexShrink: 1 }, assigned ? { color: lc.green } : null]}>{org}</Text>
                {assigned ? <Text style={{ fontSize: 11, color: lc.green, opacity: 0.8 }}>{assigned}</Text> : null}
              </View>
            </TouchableOpacity>
          );
        })}
        {orgSel && (
          <View style={{ marginTop: 8, gap: 8 }}>
            <Text style={{ fontSize: 11, color: lc.mut, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 }}>
              Funkcja dla: <Text style={{ color: lc.bone }}>{orgSel}</Text>
            </Text>
            {shuffledFuncs.filter(f => !assignedFuncs.includes(f)).map(fn => (
              <TouchableOpacity key={fn}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: lc.cardHi, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: lc.stroke }}
                onPress={() => pickFunc(fn)}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: lc.bone, flexShrink: 1 }}>{fn}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ── WriteEx ───────────────────────────────────────────────────────────────────

export function WriteEx({ ex, onDone, prompt }) {
  const lc = useLessonColors();
  const [value, setValue]   = useState('');
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  function submit() {
    if (result) return;
    const ok = lev(value.trim(), ex.answer) <= 1;
    setResult(ok ? 'ok' : 'no');
  }

  return (
    <View style={{ flex: 1 }}>
      <TopZone>
        {ex.img && <Image source={{ uri: ex.img }} style={{ width: 220, height: 220, borderRadius: 20 }} resizeMode="contain" />}
        <PromptText text={prompt} lc={lc} />
      </TopZone>
      <BottomZone lc={lc}>
        <TextInput
          ref={inputRef}
          style={[
            { backgroundColor: lc.bg1, borderWidth: 1.5, borderColor: lc.stroke, borderRadius: 14, padding: 14, fontSize: 17, color: lc.bone, fontWeight: '700' },
            result === 'ok' ? { borderColor: lc.green } : result === 'no' ? { borderColor: lc.red } : null,
          ]}
          value={value}
          onChangeText={setValue}
          placeholder="Wpisz nazwę…"
          placeholderTextColor={lc.mut}
          autoCapitalize="words"
          onSubmitEditing={submit}
          editable={!result}
        />
        {!result && (
          <TouchableOpacity
            style={[{ backgroundColor: lc.green, borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 10 }]}
            onPress={submit} disabled={value.trim().length === 0}>
            <Text style={{ fontSize: 15, fontWeight: '900', color: '#042E14' }}>Sprawdź →</Text>
          </TouchableOpacity>
        )}
        {result && (
          <FeedbackBar
            ok={result === 'ok'}
            why={result === 'no' ? `Poprawna odpowiedź: ${ex.answer}` : null}
            onNext={() => onDone(result === 'ok')}
          />
        )}
      </BottomZone>
    </View>
  );
}
