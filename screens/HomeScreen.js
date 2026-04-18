import React, { useState, useRef, useMemo } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import Svg, { Rect, Polyline, Polygon, Path, Circle } from 'react-native-svg';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../theme/ThemeContext';
import { useProfile } from '../lib/useProfile';

const UNITS = [
  { type: 'lesson', title: 'Usta i przełyk',           keys: ['1A', '1B'] },
  { type: 'lesson', title: 'Żołądek i jelito cienkie', keys: ['2A', '2B'] },
  { type: 'lesson', title: 'Jelito grube i wątroba',   keys: ['3A', '3B'] },
  { type: 'lesson', title: 'Trzustka',                  keys: ['4A', '4B'] },
  { type: 'lesson', title: 'Wątroba i drogi żółciowe', keys: ['5A', '5B'] },
  { type: 'lesson', title: 'Jelito grube — funkcje',   keys: ['6A', '6B'] },
  { type: 'lesson', title: 'Nerwy i odruchy',           keys: ['7A', '7B'] },
  { type: 'lesson', title: 'Podsumowanie',              keys: ['8'] },
];

function computeStates(completedKeys) {
  const done = new Set(completedKeys);
  const states = [];
  for (let i = 0; i < UNITS.length; i++) {
    const { keys } = UNITS[i];
    const completedCount = keys.filter(k => done.has(k)).length;
    if (completedCount === keys.length) {
      states.push('done');
    } else if (completedCount > 0) {
      states.push('half');
    } else {
      const allPrevDone = states.every(s => s === 'done');
      states.push(allPrevDone ? 'active' : 'locked');
    }
  }
  return states;
}

function NodeSvg({ state, onPress, bg }) {
  const S = 66, R = 11, cx = S / 2, cy = S / 2;

  if (state === 'active') return (
    <TouchableOpacity onPress={onPress}>
      <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
        <Rect x={2} y={2} width={S-4} height={S-4} rx={R} fill={bg}/>
        <Rect x={2} y={2} width={S-4} height={S-4} rx={R} fill="none" stroke="#FFAA44" strokeWidth={2.5}/>
        <Polygon points={`${cx-12},${cy-16} ${cx+18},${cy} ${cx-12},${cy+16}`} fill="#FFAA44"/>
      </Svg>
    </TouchableOpacity>
  );

  if (state === 'half') return (
    <TouchableOpacity onPress={onPress}>
      <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
        <Rect x={2} y={2} width={S-4} height={S-4} rx={R} fill={bg}/>
        <Path d={`M${cx},2 L${R+2},2 Q2,2 2,${R+2} L2,${S-R-2} Q2,${S-2} ${R+2},${S-2} L${cx},${S-2}`}
          stroke="#00cc55" strokeWidth={2.5} fill="none" strokeLinecap="round"/>
        <Path d={`M${cx},2 L${S-R-2},2 Q${S-2},2 ${S-2},${R+2} L${S-2},${S-R-2} Q${S-2},${S-2} ${S-R-2},${S-2} L${cx},${S-2}`}
          stroke="#FFAA44" strokeWidth={2.5} fill="none" strokeLinecap="round"/>
        <Polygon points={`${cx-12},${cy-16} ${cx+18},${cy} ${cx-12},${cy+16}`} fill="#FFAA44"/>
      </Svg>
    </TouchableOpacity>
  );

  const lf = state === 'done' ? bg : bg;
  const ls = state === 'done' ? '#00cc55' : '#2a1020';
  const op = state === 'locked' ? 0.28 : 1;

  return (
    <TouchableOpacity onPress={onPress} style={{ opacity: op }} disabled={state === 'locked'}>
      <Svg width={S} height={S} viewBox={`0 0 ${S} ${S}`}>
        <Rect x={1} y={1} width={S-2} height={S-2} rx={R} fill={lf}/>
        <Rect x={1} y={1} width={S-2} height={S-2} rx={R} fill="none" stroke={ls} strokeWidth={1.5}/>
        {state === 'done' && (
          <Polyline points={`${cx-9},${cy} ${cx-3},${cy+6} ${cx+9},${cy-7}`}
            stroke="#00cc55" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        )}
        {state === 'locked' && (
          <>
            <Rect x={cx-7} y={cy} width={14} height={10} rx={2.5} stroke="#2a1828" strokeWidth={1.8} fill="none"/>
            <Path d={`M${cx-4} ${cy} L${cx-4} ${cy-4} A4 4 0 0 1 ${cx+4} ${cy-4} L${cx+4} ${cy}`}
              stroke="#2a1828" strokeWidth={1.8} fill="none" strokeLinecap="round"/>
          </>
        )}
      </Svg>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  const { colors: C } = useTheme();
  const [revealed, setRevealed] = useState({});
  const timers = useRef({});
  const { profile, lessonProgress, refetch } = useProfile();

  useFocusEffect(React.useCallback(() => { refetch(); }, []));

  const completedKeys = lessonProgress.map(p => p.lesson_id);
  const states        = computeStates(completedKeys);
  const doneCount     = states.filter(s => s === 'done').length;
  const pct           = Math.round((doneCount / UNITS.length) * 100);

  function tapReveal(idx) {
    setRevealed(r => ({ ...r, [idx]: true }));
    clearTimeout(timers.current[idx]);
    timers.current[idx] = setTimeout(() => {
      setRevealed(r => ({ ...r, [idx]: false }));
    }, 2000);
  }

  function handleNodePress(idx) {
    const state = states[idx];
    if (state === 'active' || state === 'half') {
      const unit               = UNITS[idx];
      const firstIncompleteKey = unit.keys.find(k => !completedKeys.includes(k));
      const part               = firstIncompleteKey ?? unit.keys[0];
      navigation.navigate('Lesson', { chapterNumber: 1, part });
    } else if (state === 'done') {
      const unit = UNITS[idx];
      Alert.alert(
        'Powtórzyć lekcję?',
        `"${unit.title}" — czy chcesz powtórzyć tę lekcję od początku?`,
        [
          { text: 'Anuluj', style: 'cancel' },
          {
            text: 'Powtórz',
            onPress: () => navigation.navigate('Lesson', { chapterNumber: 1, part: unit.keys[0] }),
          },
        ]
      );
    } else if (state === 'locked') {
      tapReveal(idx);
    }
  }

  const trailDone   = '#00cc55';
  const trailHalf   = '#FFAA44';
  const trailLocked = C.border;

  return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      {/* Topbar */}
      <View style={{ paddingTop:52, paddingHorizontal:18, paddingBottom:12,
        flexDirection:'row', alignItems:'center', justifyContent:'space-between' }}>
        <Text style={{ fontSize:20, fontWeight:'900', color:C.text }}>Główna</Text>
        <View style={{ flexDirection:'row', gap:8, alignItems:'center' }}>
          <View style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
            borderRadius:20, paddingVertical:6, paddingHorizontal:12 }}>
            <Text style={{ color:C.gold, fontWeight:'900', fontSize:13 }}>
              {profile?.xp ?? 0} XP
            </Text>
          </View>
          <View style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
            borderRadius:20, paddingVertical:6, paddingHorizontal:12,
            flexDirection:'row', alignItems:'center', gap:5 }}>
            <Svg width={9} height={13} viewBox="0 0 9 13">
              <Path d="M5.5 0L2 6H5L2.5 13L9 5H5.5L7 0Z" fill={C.amber}/>
            </Svg>
            <Text style={{ color:C.amber, fontWeight:'900', fontSize:13 }}>
              {profile?.streak ?? 0}
            </Text>
          </View>
          <TouchableOpacity
            style={{ backgroundColor:C.surface2, borderWidth:1, borderColor:C.border,
              borderRadius:20, paddingVertical:7, paddingHorizontal:14 }}
            onPress={() => navigation.navigate('Courses')}>
            <Text style={{ fontSize:12, fontWeight:'800', color:C.bone }}>Kursy ›</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Chapter strip */}
      <View style={{ marginHorizontal:16, marginBottom:12, backgroundColor:C.surface,
        borderWidth:1, borderColor:C.border, borderRadius:14, padding:16 }}>
        <View style={{ flexDirection:'row', justifyContent:'space-between',
          alignItems:'center', marginBottom:6 }}>
          <View>
            <Text style={{ fontSize:12, fontWeight:'800', color:C.text }}>
              Anatomia · R1 · Układ pokarmowy
            </Text>
            <Text style={{ fontSize:10, color:C.muted, marginTop:1 }}>
              {doneCount} z {UNITS.length} ukończone
            </Text>
          </View>
          <Text style={{ fontSize:13, fontWeight:'900', color:C.green }}>{pct}%</Text>
        </View>
        <View style={{ height:4, backgroundColor:C.border, borderRadius:100, overflow:'hidden' }}>
          <View style={{ height:'100%', backgroundColor:C.green, borderRadius:100,
            width:`${pct}%` }}/>
        </View>
      </View>

      {/* Path */}
      <ScrollView style={{ flex:1 }} contentContainerStyle={{ alignItems:'center', paddingBottom:80, paddingTop:8 }}>
        {UNITS.map((unit, i) => {
          const state     = states[i];
          const side      = i % 2 === 0 ? 'left' : 'right';
          const isLocked  = state === 'locked';
          const titleText = (isLocked && !revealed[i]) ? '?????' : unit.title;
          const prevState = i > 0 ? states[i - 1] : null;
          const typeColor = state === 'locked' ? C.border : C.green;

          return (
            <React.Fragment key={i}>
              {i > 0 && (
                <View style={{ width:2, height:32, backgroundColor:
                  prevState === 'done' ? trailDone :
                  prevState === 'half' ? trailHalf : trailLocked }}/>
              )}
              <View style={{ width:'100%', height:84, alignItems:'center',
                justifyContent:'center', flexDirection:'row' }}>
                {/* Node */}
                <View style={{ alignItems:'center', zIndex:2 }}>
                  <NodeSvg state={state} onPress={() => handleNodePress(i)} bg={C.surface}/>
                </View>
                {/* Label */}
                <View style={[
                  { position:'absolute', top:'50%', width:148, transform:[{translateY:-28}] },
                  side === 'left'
                    ? { right:'50%', marginRight:42, alignItems:'flex-end' }
                    : { left:'50%', marginLeft:42 },
                ]}>
                  <Text style={{ fontSize:9, fontWeight:'800', textTransform:'uppercase',
                    letterSpacing:1, marginBottom:3, color:typeColor }}>
                    LEKCJA {i + 1}
                  </Text>
                  <Text style={{ fontSize:12, fontWeight:'800', lineHeight:18,
                    color: isLocked && !revealed[i] ? C.border : C.text,
                    letterSpacing: isLocked && !revealed[i] ? 2 : 0 }}>
                    {titleText}
                  </Text>
                  {state === 'done'   && <Text style={{ fontSize:10, marginTop:2, color:C.green }}>✓ ukończone</Text>}
                  {state === 'half'   && <Text style={{ fontSize:10, marginTop:2, color:C.amber }}>dokończ →</Text>}
                  {state === 'active' && <Text style={{ fontSize:10, marginTop:2, color:C.muted }}>zacznij teraz</Text>}
                </View>
              </View>
            </React.Fragment>
          );
        })}

        {/* Chapter 2 divider */}
        <View style={{ width:'100%', paddingHorizontal:20, paddingTop:20, paddingBottom:8,
          flexDirection:'row', alignItems:'center', gap:10 }}>
          <View style={{ flex:1, height:1, backgroundColor:C.border }}/>
          <Text style={{ fontSize:9, fontWeight:'800', textTransform:'uppercase',
            letterSpacing:2, color:C.muted }}>Rozdział 2</Text>
          <View style={{ flex:1, height:1, backgroundColor:C.border }}/>
        </View>
        <View style={{ marginHorizontal:20, marginBottom:20, borderRadius:16,
          backgroundColor:C.surface, borderWidth:1, borderColor:C.border, padding:16 }}>
          <Text style={{ fontSize:9, fontWeight:'800', textTransform:'uppercase',
            letterSpacing:1, color:C.border, marginBottom:6 }}>Anatomia · R2</Text>
          <Text style={{ fontSize:16, fontWeight:'900', color:C.border, marginBottom:4 }}>
            Układ krwionośny
          </Text>
          <Text style={{ fontSize:11, color:C.muted }}>Odblokuj po ukończeniu R1</Text>
        </View>
      </ScrollView>

      <BottomNav active="Home" navigation={navigation}/>
    </View>
  );
}
