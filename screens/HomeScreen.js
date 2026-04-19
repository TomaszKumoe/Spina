import React, { useState, useRef, useMemo, useEffect, useContext } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { TabFocusContext } from '../lib/TabFocusContext';
import Svg, { Rect, Polyline, Polygon, Path, Circle } from 'react-native-svg';
import PressScale from '../components/PressScale';
import PulseLoop from '../components/PulseLoop';
import FloatLoop from '../components/FloatLoop';
import { useTheme } from '../theme/ThemeContext';
import { useProfile } from '../lib/useProfile';
import { supabase } from '../lib/supabase';

// Każdy rozdział ma 8 jednostek: 1-7 mają po 2 części (A+B), jednostka 8 ma 1 część
const UNIT_PARTS = [
  ['1A', '1B'],
  ['2A', '2B'],
  ['3A', '3B'],
  ['4A', '4B'],
  ['5A', '5B'],
  ['6A', '6B'],
  ['7A', '7B'],
  ['8'],
];
const TOTAL_PARTS = 15; // 7×2 + 1

const LEAGUES = [
  { name: 'Cell',   color: '#00ee77', minXp: 0    },
  { name: 'Tissue', color: '#00ccaa', minXp: 300  },
  { name: 'Organ',  color: '#b060ff', minXp: 800  },
  { name: 'System', color: '#ffcc00', minXp: 1500 },
  { name: 'Genome', color: '#cc2200', minXp: 3000 },
];
function currentLeague(xp) {
  let l = LEAGUES[0];
  for (const ll of LEAGUES) { if (xp >= ll.minXp) l = ll; }
  return l;
}

function NodeSvg({ state, onPress, bg, color }) {
  const S = 66, R = 11, cx = S / 2, cy = S / 2;
  const activeColor = color || '#FFAA44';

  if (state === 'active') return (
    <FloatLoop distance={5} duration={1800}>
    <PressScale onPress={onPress} pressedScale={0.88} tension={300} friction={9}>
      <PulseLoop min={0.97} max={1.06} duration={1200}>
        <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
          <Rect x={2} y={2} width={S-4} height={S-4} rx={R} fill={bg}/>
          <Rect x={2} y={2} width={S-4} height={S-4} rx={R} fill="none" stroke={activeColor} strokeWidth={2.5}/>
          <Polygon points={`${cx-12},${cy-16} ${cx+18},${cy} ${cx-12},${cy+16}`} fill={activeColor}/>
        </Svg>
      </PulseLoop>
    </PressScale>
    </FloatLoop>
  );

  if (state === 'half') return (
    <FloatLoop distance={4} duration={2200}>
    <PressScale onPress={onPress} pressedScale={0.9} tension={300} friction={9}>
      <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
        <Rect x={2} y={2} width={S-4} height={S-4} rx={R} fill={bg}/>
        <Path d={`M${cx},2 L${R+2},2 Q2,2 2,${R+2} L2,${S-R-2} Q2,${S-2} ${R+2},${S-2} L${cx},${S-2}`}
          stroke={color || '#00ee77'} strokeWidth={2.5} fill="none" strokeLinecap="round"/>
        <Path d={`M${cx},2 L${S-R-2},2 Q${S-2},2 ${S-2},${R+2} L${S-2},${S-R-2} Q${S-2},${S-2} ${S-R-2},${S-2} L${cx},${S-2}`}
          stroke={activeColor} strokeWidth={2.5} fill="none" strokeLinecap="round"/>
        <Polygon points={`${cx-12},${cy-16} ${cx+18},${cy} ${cx-12},${cy+16}`} fill={activeColor}/>
      </Svg>
    </PressScale>
    </FloatLoop>
  );

  const ls  = state === 'done' ? (color || '#00ee77') : '#3a2030';
  const op  = state === 'locked' ? 0.25 : 1;

  return (
    <FloatLoop distance={state === 'done' ? 4 : 2} duration={2600}>
    <PressScale onPress={onPress} disabled={state === 'locked'} pressedScale={0.9} tension={300} friction={9}
      style={{ opacity: op }}>
      <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
        <Rect x={1} y={1} width={S-2} height={S-2} rx={R} fill={bg}/>
        <Rect x={1} y={1} width={S-2} height={S-2} rx={R} fill="none" stroke={ls} strokeWidth={1.5}/>
        {state === 'done' && (
          <Polyline points={`${cx-9},${cy} ${cx-3},${cy+6} ${cx+9},${cy-7}`}
            stroke={color || '#00ee77'} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        )}
        {state === 'locked' && (
          <>
            <Rect x={cx-7} y={cy} width={14} height={10} rx={2.5} stroke="#3a2030" strokeWidth={1.8} fill="none"/>
            <Path d={`M${cx-4} ${cy} L${cx-4} ${cy-4} A4 4 0 0 1 ${cx+4} ${cy-4} L${cx+4} ${cy}`}
              stroke="#3a2030" strokeWidth={1.8} fill="none" strokeLinecap="round"/>
          </>
        )}
      </Svg>
    </PressScale>
    </FloatLoop>
  );
}

function ChapterPath({ chapter, unitStates, onUnitPress, revealed, C, leagueColor }) {
  const doneCount  = unitStates.filter(s => s === 'done').length;
  const pct        = Math.round((doneCount / UNIT_PARTS.length) * 100);
  const isLocked   = unitStates.every(s => s === 'locked');
  const isDone     = doneCount === UNIT_PARTS.length;

  const trailColor = (stateA, stateB) => {
    if (stateA === 'done') return leagueColor;
    if (stateA === 'half') return leagueColor + '66';
    return C.border;
  };

  return (
    <View>
      {/* Chapter header */}
      <PressScale pressableStyle={{ marginHorizontal: 16, marginTop: 20, marginBottom: 4 }}
        pressedScale={0.97} tension={260} friction={14}>
      <View style={{
        backgroundColor: C.surface, borderWidth: 1.5,
        borderColor: isLocked ? C.border : leagueColor + '55',
        borderRadius: 16, padding: 14 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: isLocked ? 0 : 6 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 9, fontWeight: '800', textTransform: 'uppercase',
              letterSpacing: 1.2, color: isLocked ? C.border : leagueColor, marginBottom: 2 }}>
              {isLocked ? 'Zablokowany' : isDone ? '✓ Ukończony' : 'W trakcie'} · Rozdział {chapter.number}
            </Text>
            <Text style={{ fontSize: 15, fontWeight: '900',
              color: isLocked ? C.muted : C.text }}>
              {chapter.title}
            </Text>
          </View>
          {!isLocked && (
            <Text style={{ fontSize: 14, fontWeight: '900',
              color: isDone ? leagueColor : C.muted }}>
              {pct}%
            </Text>
          )}
        </View>
        {!isLocked && (
          <View style={{ height: 4, borderRadius: 2, backgroundColor: leagueColor + '22' }}>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: leagueColor, width: `${pct}%` }}/>
          </View>
        )}
      </View>
      </PressScale>

      {/* Unit nodes */}
      {!isLocked && (
        <View style={{ alignItems: 'center', paddingTop: 8 }}>
          {UNIT_PARTS.map((parts, i) => {
            const state    = unitStates[i];
            const side     = i % 2 === 0 ? 'left' : 'right';
            const isHidden = state === 'locked' && !revealed[`${chapter.number}_${i}`];
            const label    = isHidden ? '?????' : `Część ${i + 1}`;
            const prevState = i > 0 ? unitStates[i - 1] : null;

            return (
              <React.Fragment key={i}>
                {i > 0 && (
                  <View style={{ width: 2, height: 28,
                    backgroundColor: trailColor(prevState, state) }}/>
                )}
                <View style={{ width: '100%', height: 84, alignItems: 'center',
                  justifyContent: 'center', flexDirection: 'row' }}>
                  <View style={{ alignItems: 'center', zIndex: 2 }}>
                    <NodeSvg
                      state={state}
                      onPress={() => onUnitPress(chapter.number, i)}
                      bg={C.surface}
                      color={leagueColor}
                    />
                  </View>
                  <View style={[
                    { position: 'absolute', top: '50%', width: 148, transform: [{ translateY: -28 }] },
                    side === 'left'
                      ? { right: '50%', marginRight: 42, alignItems: 'flex-end' }
                      : { left: '50%', marginLeft: 42 },
                  ]}>
                    <Text style={{ fontSize: 9, fontWeight: '800', textTransform: 'uppercase',
                      letterSpacing: 1, marginBottom: 3,
                      color: state === 'locked' ? C.border : leagueColor }}>
                      Lekcja {i + 1}
                    </Text>
                    <Text style={{ fontSize: 12, fontWeight: '800', lineHeight: 18,
                      color: state === 'locked' ? C.border : C.text,
                      letterSpacing: isHidden ? 2 : 0 }}>
                      {label}
                    </Text>
                    {state === 'done' && <Text style={{ fontSize: 10, marginTop: 2, color: leagueColor }}>✓ ukończone</Text>}
                    {state === 'half' && <Text style={{ fontSize: 10, marginTop: 2, color: C.amber }}>dokończ →</Text>}
                    {state === 'active' && <Text style={{ fontSize: 10, marginTop: 2, color: C.muted }}>zacznij teraz</Text>}
                  </View>
                </View>
              </React.Fragment>
            );
          })}
        </View>
      )}
    </View>
  );
}

export default function HomeScreen({ navigation }) {
  const { colors: C } = useTheme();
  const { profile, lessonProgress, refetch } = useProfile();
  const [chapters, setChapters]   = useState([]);
  const [chapLoading, setChapLoading] = useState(true);
  const [revealed,  setRevealed]  = useState({});
  const timers = useRef({});

  const focusTick = useContext(TabFocusContext);
  useEffect(() => { refetch(); }, [focusTick]);

  useEffect(() => {
    supabase
      .from('lessons_v3')
      .select('chapter_number, title')
      .order('chapter_number')
      .then(({ data }) => {
        if (!data) { setChapLoading(false); return; }
        const map = {};
        data.forEach(r => {
          if (!map[r.chapter_number]) map[r.chapter_number] = r.title;
        });
        setChapters(
          Object.entries(map)
            .map(([num, title]) => ({ number: parseInt(num), title }))
            .sort((a, b) => a.number - b.number)
        );
        setChapLoading(false);
      });
  }, []);

  const xp          = profile?.xp ?? 0;
  const streak      = profile?.streak ?? 0;
  const league      = currentLeague(xp);
  const leagueColor = league.color;

  // Zbuduj set ukończonych kluczy — format: "chapterNumber:part"
  // Dla rozdziału 1 obsługuje też stary format "part" (backwards compat)
  const completedKeys = useMemo(
    () => new Set(lessonProgress.map(p => p.lesson_id)),
    [lessonProgress]
  );

  function isPartDone(chNum, part) {
    return completedKeys.has(`${chNum}:${part}`) ||
      (chNum === 1 && completedKeys.has(part));
  }

  function chapterPartsDone(chNum) {
    return UNIT_PARTS.flat().filter(p => isPartDone(chNum, p)).length;
  }

  function isChapterUnlocked(chNum) {
    if (chNum <= 1) return true;
    return chapterPartsDone(chNum - 1) >= TOTAL_PARTS;
  }

  function getUnitState(chNum, unitIdx) {
    if (!isChapterUnlocked(chNum)) return 'locked';
    const parts     = UNIT_PARTS[unitIdx];
    const doneParts = parts.filter(p => isPartDone(chNum, p)).length;
    if (doneParts === parts.length) return 'done';
    if (doneParts > 0) return 'half';
    // Sprawdź czy poprzednie jednostki są skończone
    for (let i = 0; i < unitIdx; i++) {
      if (!UNIT_PARTS[i].every(p => isPartDone(chNum, p))) return 'locked';
    }
    return 'active';
  }

  function handleUnitPress(chNum, unitIdx) {
    const state = getUnitState(chNum, unitIdx);
    if (state === 'locked') {
      const key = `${chNum}_${unitIdx}`;
      setRevealed(r => ({ ...r, [key]: true }));
      clearTimeout(timers.current[key]);
      timers.current[key] = setTimeout(
        () => setRevealed(r => ({ ...r, [key]: false })),
        2000
      );
      return;
    }
    if (state === 'done') {
      Alert.alert(
        'Powtórzyć lekcję?',
        'Czy chcesz powtórzyć tę lekcję od początku?',
        [
          { text: 'Anuluj', style: 'cancel' },
          {
            text: 'Powtórz',
            onPress: () => navigation.navigate('Lesson', {
              chapterNumber: chNum,
              part: UNIT_PARTS[unitIdx][0],
            }),
          },
        ]
      );
      return;
    }
    const parts           = UNIT_PARTS[unitIdx];
    const firstIncomplete = parts.find(p => !isPartDone(chNum, p)) ?? parts[0];
    navigation.navigate('Lesson', { chapterNumber: chNum, part: firstIncomplete });
  }

  const totalDone    = chapters.reduce((s, ch) => s + chapterPartsDone(ch.number), 0);
  const totalPossible = chapters.length * TOTAL_PARTS;
  const overallPct   = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Topbar */}
      <View style={{ paddingTop: 52, paddingHorizontal: 18, paddingBottom: 12,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontSize: 32, fontWeight: '900', color: C.text, letterSpacing: -1 }}>Spina</Text>
          {!chapLoading && (
            <Text style={{ fontSize: 11, color: C.muted, marginTop: 1 }}>
              {totalDone}/{totalPossible} lekcji · {overallPct}%
            </Text>
          )}
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <PressScale pressedScale={0.91} tension={320} friction={10}
            onPress={() => navigation.navigate('Courses')}>
            <View style={{ backgroundColor: C.surface, borderWidth: 1.5,
              borderColor: C.muted + '55', borderRadius: 20,
              paddingVertical: 6, paddingHorizontal: 12 }}>
              <Text style={{ color: C.text, fontWeight: '800', fontSize: 13 }}>Courses</Text>
            </View>
          </PressScale>
          <PressScale pressedScale={0.91} tension={320} friction={10}>
            <PulseLoop min={0.97} max={1.03} duration={2200}>
              <View style={{ backgroundColor: C.surface, borderWidth: 1.5,
                borderColor: C.green + '66', borderRadius: 20,
                paddingVertical: 6, paddingHorizontal: 12 }}>
                <Text style={{ color: C.green, fontWeight: '900', fontSize: 13 }}>
                  {xp} XP
                </Text>
              </View>
            </PulseLoop>
          </PressScale>
          <PressScale pressedScale={0.91} tension={320} friction={10}>
            <View style={{ backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
              borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12,
              flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Svg width={9} height={13} viewBox="0 0 9 13">
                <Path d="M5.5 0L2 6H5L2.5 13L9 5H5.5L7 0Z" fill={C.amber}/>
              </Svg>
              <Text style={{ color: C.amber, fontWeight: '900', fontSize: 13 }}>{streak}</Text>
            </View>
          </PressScale>
        </View>
      </View>

      {chapLoading ? (
        <ActivityIndicator color={leagueColor} style={{ marginTop: 60 }}/>
      ) : (
        <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
          {chapters.map((chapter, idx) => {
            const unitStates = UNIT_PARTS.map((_, ui) => getUnitState(chapter.number, ui));
            return (
              <ChapterPath
                key={chapter.number}
                chapter={chapter}
                unitStates={unitStates}
                onUnitPress={handleUnitPress}
                revealed={revealed}
                C={C}
                leagueColor={leagueColor}
              />
            );
          })}
          <View style={{ height: 20 }}/>
        </ScrollView>
      )}

    </View>
  );
}
