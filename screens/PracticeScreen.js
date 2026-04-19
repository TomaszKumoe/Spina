import React, { useMemo } from 'react';
import { View, Text, ScrollView } from 'react-native';
import Svg, { Path, Rect, Polyline, Circle, Line } from 'react-native-svg';
import PressScale from '../components/PressScale';
import { useTheme } from '../theme/ThemeContext';
import { useProfile } from '../lib/useProfile';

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
function nextLeague(xp) { return LEAGUES.find(l => l.minXp > xp) || null; }

const TOTAL_PARTS = 180;

const GREEN = '#00ee77';

function IconBook({ c }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 20 20" fill="none">
      <Rect x={3} y={2} width={11} height={15} rx={1.5} stroke={c} strokeWidth={1.5}/>
      <Path d="M14 2h2a1 1 0 011 1v12a1 1 0 01-1 1h-2" stroke={c} strokeWidth={1.5}/>
      <Line x1={6} y1={7} x2={11} y2={7} stroke={c} strokeWidth={1.3} strokeLinecap="round"/>
      <Line x1={6} y1={10} x2={9} y2={10} stroke={c} strokeWidth={1.3} strokeLinecap="round"/>
    </Svg>
  );
}

function IconFire({ c }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 20 20" fill="none">
      <Path d="M10 18C6.5 18 4 15.5 4 12.5C4 9 7 7 7 7C7 9.5 9 10 9 10C9 8 10.5 5 13 3C13 6 15 7.5 15 10C15 10 16 8.5 16 7C18 9 18 11 18 12.5C18 15.5 13.5 18 10 18Z"
        stroke={c} strokeWidth={1.5} strokeLinejoin="round" fill="none"/>
    </Svg>
  );
}

function IconTrophy({ c }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 20 20" fill="none">
      <Path d="M7 3h6v7a3 3 0 01-6 0V3z" stroke={c} strokeWidth={1.5} fill="none"/>
      <Path d="M7 5H4v3a3 3 0 003 3" stroke={c} strokeWidth={1.5} strokeLinecap="round" fill="none"/>
      <Path d="M13 5h3v3a3 3 0 01-3 3" stroke={c} strokeWidth={1.5} strokeLinecap="round" fill="none"/>
      <Line x1={10} y1={13} x2={10} y2={16} stroke={c} strokeWidth={1.5} strokeLinecap="round"/>
      <Line x1={7} y1={16} x2={13} y2={16} stroke={c} strokeWidth={1.5} strokeLinecap="round"/>
    </Svg>
  );
}

function StatCard({ label, value, unit, Icon, accent, C }) {
  return (
    <PressScale pressedScale={0.93} tension={280} friction={11} style={{ flex: 1 }}>
      <View style={{
        backgroundColor: C.surface,
        borderWidth: 2,
        borderColor: accent + '55',
        borderRadius: 18,
        padding: 14,
        alignItems: 'center',
        gap: 4,
      }}>
        <Icon c={accent} />
        <Text style={{ fontSize: 34, fontWeight: '900', color: accent, lineHeight: 38 }}>{value}</Text>
        <Text style={{ fontSize: 12, fontWeight: '800', color: C.text }}>{unit}</Text>
        <Text style={{ fontSize: 9, color: C.muted, textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}</Text>
      </View>
    </PressScale>
  );
}

function DataRow({ label, value, suffix, C, last }) {
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
      borderBottomWidth: last ? 0 : 1, borderBottomColor: C.border,
    }}>
      <Text style={{ flex: 1, fontSize: 14, fontWeight: '600', color: C.text }}>{label}</Text>
      <Text style={{ fontSize: 16, fontWeight: '900', color: GREEN }}>{value}</Text>
      {!!suffix && <Text style={{ fontSize: 12, color: C.muted, marginLeft: 5 }}>{suffix}</Text>}
    </View>
  );
}

export default function PracticeScreen({ navigation }) {
  const { colors: C } = useTheme();
  const { profile, lessonProgress } = useProfile();

  const xp      = profile?.xp ?? 0;
  const streak  = profile?.streak ?? 0;
  const longest = profile?.longestStreak ?? 0;
  const league  = currentLeague(xp);
  const next    = nextLeague(xp);
  const lc      = league.color;

  const today = new Date().toISOString().split('T')[0];

  const lessonsToday = useMemo(() =>
    lessonProgress.filter(p => p.completed_at?.startsWith(today)).length,
  [lessonProgress, today]);

  const activeDays = useMemo(() => {
    const s = new Set(lessonProgress.map(p => p.completed_at?.split('T')[0]).filter(Boolean));
    return s.size;
  }, [lessonProgress]);

  const avgXpPerDay    = activeDays > 0 ? Math.round(xp / activeDays) : 0;
  const completedParts = lessonProgress.length;
  const coursePct      = Math.min(100, Math.round((completedParts / TOTAL_PARTS) * 100));
  const leaguePct      = next ? Math.min(1, (xp - league.minXp) / (next.minXp - league.minXp)) : 1;

  const xpMap = useMemo(() => {
    const m = {};
    lessonProgress.forEach(lp => {
      if (!lp.completed_at) return;
      const day = lp.completed_at.split('T')[0];
      m[day] = (m[day] || 0) + (lp.xp_earned ?? 20);
    });
    return m;
  }, [lessonProgress]);

  const days14 = useMemo(() =>
    Array.from({ length: 14 }, (_, i) => {
      const d   = new Date(Date.now() - (13 - i) * 86_400_000);
      const key = d.toISOString().split('T')[0];
      return { key, xp: xpMap[key] || 0, isToday: i === 13, weekday: d.getDay() };
    }),
  [xpMap]);

  const maxXp       = Math.max(...days14.map(d => d.xp), 1);
  const totalLast14 = days14.reduce((s, d) => s + d.xp, 0);

  const card = {
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: GREEN + '44',
    borderRadius: 20,
    padding: 18,
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Topbar */}
      <View style={{ paddingTop: 52, paddingHorizontal: 20, paddingBottom: 14 }}>
        <Text style={{ fontSize: 32, fontWeight: '900', color: C.text, letterSpacing: -1 }}>Spina</Text>
        <View style={{ width: 32, height: 3, borderRadius: 2, backgroundColor: GREEN, marginTop: 6 }}/>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100, gap: 12 }}>

        {/* ── XP hero ── */}
        <PressScale pressedScale={0.97} tension={250} friction={14}>
        <View style={card}>
          <Text style={{ fontSize: 10, fontWeight: '800', textTransform: 'uppercase',
            letterSpacing: 2, color: C.muted, marginBottom: 4 }}>Laczne XP</Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
            <Text style={{ fontSize: 64, fontWeight: '900', color: GREEN, lineHeight: 70 }}>{xp}</Text>
            <Text style={{ fontSize: 16, color: C.muted, fontWeight: '600' }}>punktow</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <View style={{ backgroundColor: lc + '22', borderRadius: 100,
              paddingVertical: 5, paddingHorizontal: 14,
              borderWidth: 1.5, borderColor: lc }}>
              <Text style={{ fontSize: 13, fontWeight: '900', color: lc }}>{league.name}</Text>
            </View>
            {next ? (
              <Text style={{ fontSize: 13, color: C.muted }}>
                {next.minXp - xp} XP do{' '}
                <Text style={{ color: next.color, fontWeight: '900' }}>{next.name}</Text>
              </Text>
            ) : (
              <Text style={{ fontSize: 13, color: lc, fontWeight: '900' }}>Najwyzsza liga</Text>
            )}
          </View>

          <View style={{ height: 8, borderRadius: 4, backgroundColor: lc + '22' }}>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: lc, width: `${leaguePct * 100}%` }}/>
          </View>
        </View>
        </PressScale>

        {/* ── Mini stats ── */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <StatCard label="Dzis"   value={lessonsToday} unit="lekcji" Icon={IconBook}   accent={GREEN}   C={C}/>
          <StatCard label="Streak" value={streak}       unit="dni"    Icon={IconFire}   accent={C.amber} C={C}/>
          <StatCard label="Rekord" value={longest}      unit="dni"    Icon={IconTrophy} accent={C.gold}  C={C}/>
        </View>

        {/* ── Wykres XP 14 dni ── */}
        <PressScale pressedScale={0.97} tension={250} friction={14}>
        <View style={card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: '900', color: C.text }}>XP — ostatnie 14 dni</Text>
            <Text style={{ fontSize: 13, fontWeight: '700', color: GREEN }}>{totalLast14} XP</Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <View style={{ width: 36, height: 148, justifyContent: 'space-between',
              alignItems: 'flex-end', paddingBottom: 2 }}>
              {[maxXp, Math.round(maxXp * 0.75), Math.round(maxXp * 0.5), Math.round(maxXp * 0.25), 0].map((v, i) => (
                <Text key={i} style={{ fontSize: 10, color: C.muted, fontWeight: '700' }}>{v}</Text>
              ))}
            </View>

            <View style={{ flex: 1 }}>
              <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 136 }}>
                {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
                  <View key={i} style={{
                    position: 'absolute', left: 0, right: 0,
                    top: (1 - f) * 128, height: 1,
                    backgroundColor: C.border, opacity: 0.5,
                  }}/>
                ))}
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 136 }}>
                {days14.map(d => {
                  const bh    = d.xp > 0 ? Math.max(8, (d.xp / maxXp) * 124) : 3;
                  const color = d.isToday ? GREEN : d.xp > 0 ? GREEN + 'aa' : C.border + '44';
                  const showVal = d.xp > 0 && (d.isToday || d.xp === maxXp);
                  return (
                    <View key={d.key} style={{ flex: 1, height: 136, justifyContent: 'flex-end', alignItems: 'center' }}>
                      {showVal && (
                        <Text style={{ fontSize: 8, fontWeight: '900', color: GREEN, marginBottom: 2 }}>{d.xp}</Text>
                      )}
                      <View style={{ width: '100%', height: bh, borderRadius: 4, backgroundColor: color }}/>
                    </View>
                  );
                })}
              </View>

              <View style={{ height: 1.5, backgroundColor: C.border }}/>

              <View style={{ flexDirection: 'row', marginTop: 5, gap: 3 }}>
                {days14.map(d => {
                  const DAY  = ['Nd','Pn','Wt','Sr','Cz','Pt','Sb'];
                  const show = d.isToday || d.weekday === 1 || d.weekday === 5;
                  return (
                    <View key={d.key} style={{ flex: 1, alignItems: 'center' }}>
                      <Text style={{ fontSize: 8, fontWeight: d.isToday ? '900' : '600',
                        color: d.isToday ? GREEN : C.muted }}>
                        {show ? (d.isToday ? 'Dzis' : DAY[d.weekday]) : ''}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        </View>
        </PressScale>

        {/* ── Dane ── */}
        <PressScale pressedScale={0.97} tension={250} friction={14}>
        <View style={card}>
          <Text style={{ fontSize: 10, fontWeight: '800', textTransform: 'uppercase',
            letterSpacing: 2, color: C.muted, marginBottom: 6 }}>Dane</Text>
          <DataRow label="Ukonczone czesci" value={completedParts} suffix={`/ ${TOTAL_PARTS}`} C={C}/>
          <DataRow label="Aktywne dni"      value={activeDays}     suffix="dni"                C={C}/>
          <DataRow label="Sr. XP na dzien"  value={avgXpPerDay}    suffix="XP"                 C={C}/>
          <DataRow label="Liga"             value={league.name}    suffix={`${league.minXp}+ XP`} C={C} last/>
        </View>
        </PressScale>

      </ScrollView>

    </View>
  );
}
