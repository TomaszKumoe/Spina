import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Image } from 'react-native';
import Svg, { Rect, Circle, Line, Path } from 'react-native-svg';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../theme/ThemeContext';
import { useProfile } from '../lib/useProfile';
import { supabase } from '../lib/supabase';

function FlagImg({ code, size = 16 }) {
  if (!code) return null;
  return (
    <Image
      source={{ uri: `https://hatscripts.github.io/circle-flags/flags/${code.toLowerCase()}.svg` }}
      style={{ width: size, height: size, borderRadius: size / 2 }}
    />
  );
}

// ─ Liga definitions ─────────────────────────────────────
const LEAGUES = [
  { name: 'Cell',   color: '#00aa44', minXp: 0,    icon: 'cell'   },
  { name: 'Tissue', color: '#4a9ee8', minXp: 300,  icon: 'tissue' },
  { name: 'Organ',  color: '#b060ff', minXp: 800,  icon: 'organ'  },
  { name: 'System', color: '#ffcc00', minXp: 1500, icon: 'system' },
  { name: 'Genome', color: '#cc2200', minXp: 3000, icon: 'genome' },
];

function currentLeague(xp) {
  let league = LEAGUES[0];
  for (const l of LEAGUES) { if (xp >= l.minXp) league = l; }
  return league;
}

function nextLeague(xp) {
  return LEAGUES.find(l => l.minXp > xp) || null;
}

// ─ Tier icons (Cell visual language) ────────────────────
// Każda liga używa tego samego kształtu bazowego (zaokrąglony kwadrat),
// ale ma inną wewnętrzną strukturę odpowiadającą poziomowi biologicznym.
function TierIcon({ id, color, size = 72, inactive = false, C = {} }) {
  const c    = inactive ? (C.border || '#3a2030') : color;
  const fill = inactive ? (C.bg    || '#1a0810') : color + '18';
  const sw   = size * 0.05;
  const cx   = size / 2;
  const pad  = size * 0.1;
  const rx   = size * 0.22;

  // Cell – pojedynczy pierścień + kropka (komórka)
  if (id === 'cell') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Circle cx={cx} cy={cx} r={size*0.2}  stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.07} fill={c}/>
    </Svg>
  );

  // Tissue – dwa pierścienie (tkanka = wiele komórek)
  if (id === 'tissue') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Circle cx={cx} cy={cx} r={size*0.24} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.13} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.05} fill={c}/>
    </Svg>
  );

  // Organ – trzy pierścienie (organ = złożona tkanka)
  if (id === 'organ') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Circle cx={cx} cy={cx} r={size*0.26} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.17} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.08} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.03} fill={c}/>
    </Svg>
  );

  // System – pierścień + linie krzyżowe (układ narządów)
  if (id === 'system') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Circle cx={cx} cy={cx} r={size*0.22} stroke={c} strokeWidth={sw}/>
      <Line x1={cx-size*0.22} y1={cx} x2={cx+size*0.22} y2={cx} stroke={c} strokeWidth={sw*0.7}/>
      <Line x1={cx} y1={cx-size*0.22} x2={cx} y2={cx+size*0.22} stroke={c} strokeWidth={sw*0.7}/>
      <Circle cx={cx} cy={cx} r={size*0.06} fill={c}/>
    </Svg>
  );

  // Genome – kwadrat wewnętrzny (DNA/helix)
  if (id === 'genome') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Rect x={cx-size*0.2} y={cx-size*0.2} width={size*0.4} height={size*0.4} rx={size*0.08}
        stroke={c} strokeWidth={sw} fill="none"/>
      <Circle cx={cx} cy={cx} r={size*0.08} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.03} fill={c}/>
    </Svg>
  );

  return null;
}

// ─ Podium (opcja A: kolor ligi na awatarze, numer medalu w słupku) ───────────
// 1 gracz → tylko 1. miejsce; 2 → lewy+środek; 3+ → pełne podium
const MEDAL_COLOR = ['#F0A500', '#B8C4CC', '#CD7F32'];
const MEDAL_TEXT  = ['#1a1000', '#1a1a2a', '#fff'];

function Podium({ entries, leagueColor, C }) {
  if (!entries.length) return null;

  const n = Math.min(entries.length, 3);

  // Kolejność wyświetlania: 2. lewy, 1. środek, 3. prawy
  const slotDefs = n >= 3
    ? [{ idx:1, h:88, sz:52 }, { idx:0, h:120, sz:62 }, { idx:2, h:68, sz:46 }]
    : n === 2
      ? [{ idx:1, h:88, sz:52 }, { idx:0, h:120, sz:62 }]
      : [{ idx:0, h:120, sz:62 }];

  return (
    <View style={{ backgroundColor: C.surface, borderWidth:1, borderColor: C.border,
      borderRadius:20, paddingTop:16, paddingHorizontal:8, overflow:'hidden',
      flexDirection:'row', alignItems:'flex-end', justifyContent:'center', gap:4,
      marginBottom:4 }}>
      {slotDefs.map(({ idx, h, sz }) => {
        const entry   = entries[idx];
        const isFirst = idx === 0;
        const mc      = MEDAL_COLOR[idx];
        const mt      = MEDAL_TEXT[idx];

        return (
          <View key={idx} style={{ flex: isFirst ? 1.2 : 1, alignItems:'center' }}>
            {isFirst ? (
              <Svg width={22} height={17} style={{ marginBottom:4 }}>
                <Path d="M1 13L4 4L8 9L11 2L14 9L18 4L21 13H1Z" fill="#F0A500"/>
                <Rect x={1} y={13} width={20} height={3} rx={1.5} fill="#F0A500"/>
              </Svg>
            ) : (
              <View style={{ height:21 }}/>
            )}

            {/* Avatar – zdjęcie profilowe lub flaga, kolor ligi na obwódce */}
            <View style={{ width:sz, height:sz, borderRadius:sz/2,
              backgroundColor:'rgba(0,0,0,0.35)',
              borderWidth:2.5, borderColor:leagueColor,
              alignItems:'center', justifyContent:'center', marginBottom:6,
              shadowColor:leagueColor, shadowRadius: isFirst ? 10 : 6,
              shadowOpacity:0.6, elevation:4, overflow:'hidden' }}>
              <FlagImg code={entry.nationality} size={sz * 0.65}/>
            </View>

            <Text numberOfLines={1} style={{ fontSize: isFirst ? 12 : 11,
              fontWeight:'900', color: entry.you ? leagueColor : '#F0E6D0',
              textAlign:'center', marginBottom:2 }}>
              {entry.name}{entry.you ? ' · Ty' : ''}
            </Text>
            <Text style={{ fontSize:11, fontWeight:'800', color:leagueColor, marginBottom:6 }}>
              {entry.xp} XP
            </Text>

            {/* Słupek — gradient liga → medal */}
            <View style={{ width:'100%', height:h,
              borderTopLeftRadius:10, borderTopRightRadius:10,
              borderTopWidth:2.5, borderTopColor:leagueColor,
              alignItems:'center', justifyContent:'center',
              backgroundColor: leagueColor + '44' }}>
              <Text style={{ fontSize: isFirst ? 38 : 28, fontWeight:'900', color:mc,
                textShadowColor:'rgba(0,0,0,0.4)', textShadowOffset:{width:0,height:2},
                textShadowRadius:6 }}>
                {idx + 1}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

// ─ Progress bar ──────────────────────────────────────────
function XpBar({ value, max, color }) {
  const pct = Math.min(1, max > 0 ? value / max : 0);
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: color + '30', marginTop: 8 }}>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: color, width: `${pct * 100}%` }}/>
    </View>
  );
}

export default function RanksScreen({ navigation }) {
  const { colors: C } = useTheme();
  const { profile, loading: profileLoading } = useProfile();
  const [board, setBoard]         = useState([]);
  const [boardLoading, setBoardLoading] = useState(true);

  const xp     = profile?.xp ?? 0;
  const league = currentLeague(xp);
  const next   = nextLeague(xp);

  const s = useMemo(() => makeStyles(C), [C]);

  useEffect(() => {
    async function fetchBoard() {
      setBoardLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      const { data: xpRows }   = await supabase
        .from('user_xp').select('user_id, total_xp').order('total_xp', { ascending: false });

      if (!xpRows?.length) { setBoardLoading(false); return; }

      const { data: userRows } = await supabase
        .from('users').select('id, username, email, nationality, avatar_url').in('id', xpRows.map(r => r.user_id));

      const userMap = {};
      (userRows || []).forEach(u => { userMap[u.id] = u; });

      setBoard(xpRows.map(r => {
        const u    = userMap[r.user_id];
        const name = u?.username || u?.email?.split('@')[0] || 'Anonim';
        return {
          name,
          xp:          r.total_xp,
          you:         r.user_id === user?.id,
          nationality: u?.nationality ?? null,
          avatarUrl:   u?.avatar_url  ?? null,
        };
      }));
      setBoardLoading(false);
    }
    fetchBoard();
  }, []);

  const loading = profileLoading || boardLoading;

  return (
    <View style={[s.screen, { backgroundColor: C.bg }]}>
      <View style={s.topbar}>
        <Text style={[s.topbarTitle, { color: C.text }]}>Rangi</Text>
        {xp > 0 && (
          <View style={[s.leaguePill, { borderColor: league.color }]}>
            <TierIcon id={league.icon} color={league.color} size={16}/>
            <Text style={[s.leaguePillTxt, { color: league.color }]}>{league.name}</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={[s.scroll, { paddingBottom: 100 }]}>
        {loading ? (
          <ActivityIndicator color={C.red} style={{ marginTop: 40 }}/>
        ) : xp === 0 ? (

          /* ── Locked ── */
          <View style={[s.lockedCard, { backgroundColor: C.surface, borderColor: C.border }]}>
            <View style={{ opacity: 0.2 }}>
              <TierIcon id="cell" color={C.muted} size={80}/>
            </View>
            <Text style={[s.lockedTitle, { color: C.text }]}>Ligi są zablokowane</Text>
            <Text style={[s.lockedSub, { color: C.muted }]}>
              Ukończ pierwszą lekcję, żeby dołączyć do ligi i rywalizować z innymi.
            </Text>
            <View style={[s.hintRow, { backgroundColor: C.bg, borderColor: C.border }]}>
              <Text style={{ fontSize: 16, color: C.green }}>→</Text>
              <Text style={[s.hintTxt, { color: C.text }]}>Wróć na ekran główny i zacznij Lekcję 1</Text>
            </View>
          </View>

        ) : (
          <>
            {/* ── Current league ── */}
            <View style={[s.leagueCard, { backgroundColor: C.surface, borderColor: league.color + '55' }]}>
              <TierIcon id={league.icon} color={league.color} size={80}/>
              <View style={{ flex: 1 }}>
                <Text style={[s.leagueLabel, { color: C.muted }]}>Twoja liga</Text>
                <Text style={[s.leagueName, { color: league.color }]}>{league.name}</Text>
                <Text style={[s.leagueXp, { color: C.muted }]}>{xp} XP zdobyte</Text>
                {next && (
                  <>
                    <Text style={[s.leagueNext, { color: C.muted }]}>
                      Do <Text style={{ color: next.color }}>{next.name}</Text>: {next.minXp - xp} XP
                    </Text>
                    <XpBar value={xp - league.minXp} max={next.minXp - league.minXp} color={league.color}/>
                  </>
                )}
              </View>
            </View>

            {/* ── League ladder ── */}
            <View style={[s.card, { backgroundColor: C.surface, borderColor: C.border }]}>
              <Text style={[s.sectionLabel, { color: C.muted }]}>Wszystkie ligi</Text>
              {LEAGUES.map(l => {
                const active  = l.name === league.name;
                const reached = xp >= l.minXp;
                return (
                  <View key={l.name} style={[s.ladderRow,
                    active && { backgroundColor: C.bg, borderRadius: 12 }]}>
                    <TierIcon id={l.icon} color={l.color} size={40} inactive={!reached} C={C}/>
                    <View style={{ flex: 1 }}>
                      <Text style={[s.ladderName, { color: reached ? l.color : C.border }]}>
                        {l.name}
                      </Text>
                      <Text style={[s.ladderMin, { color: C.muted }]}>od {l.minXp} XP</Text>
                    </View>
                    {active && (
                      <View style={[s.youBadge, { borderColor: l.color }]}>
                        <Text style={[s.youBadgeTxt, { color: l.color }]}>Ty</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>

            {/* ── Leaderboard ── */}
            {board.length > 0 && (
              <View style={[s.card, { backgroundColor: C.surface, borderColor: C.border }]}>
                <Text style={[s.sectionLabel, { color: C.muted }]}>
                  Tabela wyników · {league.name}
                </Text>

                {/* Podium – pokazuje tylu uczestników ilu jest w board (max 2) */}
                <Podium entries={board} leagueColor={league.color} C={C}/>

                {/* Wiersze od miejsca 4. — kolor na podstawie XP ligi gracza */}
                {board.slice(3).map((entry, i) => {
                  const pL      = currentLeague(entry.xp);
                  const rowBg   = entry.you ? league.color + '22' : pL.color + '12';
                  const rankCol = pL.color;
                  const nameCol = entry.you ? league.color : pL.minXp >= 300 ? C.text : C.muted;
                  const xpCol   = pL.color;
                  const hasUp   = pL.minXp > 0;
                  return (
                    <View key={i} style={{ flexDirection:'row', alignItems:'center',
                      gap:12, paddingVertical:11, paddingHorizontal:14,
                      backgroundColor: rowBg,
                      borderLeftWidth:3, borderLeftColor: pL.color,
                      borderTopWidth: i === 0 ? 0 : 1, borderTopColor: C.border }}>
                      <Text style={{ fontSize:14, fontWeight:'900', width:22,
                        textAlign:'center', color:rankCol }}>{i + 4}</Text>
                      <FlagImg code={entry.nationality} size={20}/>
                      <Text numberOfLines={1} style={{ flex:1, fontSize:14,
                        fontWeight: entry.you || hasUp ? '800' : '600',
                        color: nameCol }}>
                        {entry.name}{entry.you ? ' (Ty)' : ''}
                      </Text>
                      <Text style={{ fontSize:14, fontWeight:'900', color:xpCol }}>
                        {entry.xp}
                      </Text>
                      {hasUp ? (
                        <View style={{ backgroundColor:pL.color, borderRadius:5,
                          paddingVertical:2, paddingHorizontal:7 }}>
                          <Text style={{ fontSize:9, fontWeight:'800', color:'#000' }}>▲</Text>
                        </View>
                      ) : (
                        <View style={{ width:26 }}/>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <BottomNav active="Ranks" navigation={navigation}/>
    </View>
  );
}

function makeStyles(C) {
  return StyleSheet.create({
    screen:       { flex: 1 },
    topbar:       { paddingTop: 52, paddingHorizontal: 18, paddingBottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    topbarTitle:  { fontSize: 20, fontWeight: '900' },
    leaguePill:   { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderRadius: 20, paddingVertical: 5, paddingHorizontal: 12 },
    leaguePillTxt:{ fontSize: 12, fontWeight: '800' },
    scroll:       { padding: 16, gap: 14 },

    lockedCard:   { borderWidth: 1, borderRadius: 24, padding: 28, alignItems: 'center', gap: 14, marginTop: 24 },
    lockedTitle:  { fontSize: 20, fontWeight: '900', textAlign: 'center' },
    lockedSub:    { fontSize: 14, textAlign: 'center', lineHeight: 22 },
    hintRow:      { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16, borderWidth: 1, marginTop: 6 },
    hintTxt:      { fontSize: 13, fontWeight: '700' },

    leagueCard:   { borderWidth: 1.5, borderRadius: 20, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 18 },
    leagueLabel:  { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 3 },
    leagueName:   { fontSize: 26, fontWeight: '900' },
    leagueXp:     { fontSize: 13, marginTop: 2 },
    leagueNext:   { fontSize: 12, marginTop: 4 },

    card:         { borderWidth: 1, borderRadius: 20, padding: 18, gap: 4 },
    sectionLabel: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8 },
    ladderRow:    { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8, paddingHorizontal: 10 },
    ladderName:   { fontSize: 14, fontWeight: '800' },
    ladderMin:    { fontSize: 11, marginTop: 1 },
    youBadge:     { borderWidth: 1.5, borderRadius: 10, paddingVertical: 3, paddingHorizontal: 10 },
    youBadgeTxt:  { fontSize: 11, fontWeight: '800' },

    boardRow:     { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, gap: 12 },
    boardRank:    { fontSize: 15, fontWeight: '900', width: 24, textAlign: 'center' },
    boardName:    { flex: 1, fontSize: 14, fontWeight: '700' },
    boardXp:      { fontSize: 13, fontWeight: '800' },
  });
}
