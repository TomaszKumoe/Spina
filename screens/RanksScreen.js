import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Image, Modal, TouchableOpacity } from 'react-native';
import Svg, { Rect, Circle, Line } from 'react-native-svg';
import PressScale from '../components/PressScale';
import PulseLoop from '../components/PulseLoop';
import FloatLoop from '../components/FloatLoop';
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

let _boardCache = null;

const LEAGUES = [
  { name: 'Cell',   color: '#00ee77', minXp: 0,    icon: 'cell'   },
  { name: 'Tissue', color: '#22bbff', minXp: 300,  icon: 'tissue' },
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

function TierIcon({ id, color, size = 56, inactive = false, C = {} }) {
  const c    = inactive ? (C.border || '#3a2030') : color;
  const fill = inactive ? (C.bg    || '#1a0810') : color + '18';
  const sw   = size * 0.06;
  const cx   = size / 2;
  const pad  = size * 0.1;
  const rx   = size * 0.22;

  if (id === 'cell') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Circle cx={cx} cy={cx} r={size*0.2}  stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.07} fill={c}/>
    </Svg>
  );
  if (id === 'tissue') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Circle cx={cx} cy={cx} r={size*0.24} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.13} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.05} fill={c}/>
    </Svg>
  );
  if (id === 'organ') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Circle cx={cx} cy={cx} r={size*0.26} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.17} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.08} stroke={c} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.03} fill={c}/>
    </Svg>
  );
  if (id === 'system') return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={pad} y={pad} width={size-pad*2} height={size-pad*2} rx={rx} stroke={c} strokeWidth={sw} fill={fill}/>
      <Circle cx={cx} cy={cx} r={size*0.22} stroke={c} strokeWidth={sw}/>
      <Line x1={cx-size*0.22} y1={cx} x2={cx+size*0.22} y2={cx} stroke={c} strokeWidth={sw*0.7}/>
      <Line x1={cx} y1={cx-size*0.22} x2={cx} y2={cx+size*0.22} stroke={c} strokeWidth={sw*0.7}/>
      <Circle cx={cx} cy={cx} r={size*0.06} fill={c}/>
    </Svg>
  );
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

function XpBar({ value, max, color }) {
  const pct = Math.min(1, max > 0 ? value / max : 0);
  return (
    <View style={{ height: 7, borderRadius: 4, backgroundColor: color + '30', marginTop: 8 }}>
      <View style={{ height: 7, borderRadius: 4, backgroundColor: color, width: `${pct * 100}%` }}/>
    </View>
  );
}

function UserProfileModal({ visible, entry, onClose, myProfile, onFollowChange, C }) {
  const [followersCount, setFollowersCount] = useState(null);
  const [followingCount, setFollowingCount] = useState(null);
  const [loading, setLoading] = useState(false);

  const league = currentLeague(entry?.xp ?? 0);
  const lc = league.color;

  const myFollowing = myProfile?.following ?? [];
  const isFollowing = entry?.id ? myFollowing.some(f => f.id === entry.id) : false;
  const isMe = entry?.you;

  useEffect(() => {
    if (!visible || !entry?.id) return;
    setFollowersCount(null);
    setFollowingCount(null);
    setLoading(true);
    Promise.all([
      supabase.from('users').select('id').like('following', `%${entry.id}%`),
      supabase.from('users').select('following').eq('id', entry.id).single(),
    ]).then(([followersRes, userRes]) => {
      setFollowersCount(followersRes.data?.length ?? 0);
      try {
        const f = userRes.data?.following ? JSON.parse(userRes.data.following) : [];
        setFollowingCount(Array.isArray(f) ? f.length : 0);
      } catch { setFollowingCount(0); }
      setLoading(false);
    });
  }, [visible, entry?.id]);

  async function handleFollow() {
    if (!myProfile || !entry?.id) return;
    const name = entry.name;
    const nat  = entry.nationality ?? null;
    const next = isFollowing
      ? myFollowing.filter(f => f.id !== entry.id)
      : [...myFollowing, { id: entry.id, name, nationality: nat }];
    await supabase.from('users')
      .update({ following: JSON.stringify(next) })
      .eq('id', myProfile.id);
    onFollowChange(next);
  }

  if (!entry) return null;

  const initial = (entry.name || '?').charAt(0).toUpperCase();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <TouchableOpacity activeOpacity={1} onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' }}>
        <TouchableOpacity activeOpacity={1} onPress={() => {}}
          style={{ backgroundColor: C.bg, borderTopLeftRadius: 32, borderTopRightRadius: 32,
            paddingBottom: 40, paddingTop: 8 }}>

          {/* Uchwyt */}
          <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: C.border,
            alignSelf: 'center', marginBottom: 20 }}/>

          {/* Avatar + imię */}
          <View style={{ alignItems: 'center', paddingHorizontal: 24, gap: 12 }}>
            <PulseLoop min={0.97} max={1.03} duration={2200}>
              <View style={{ width: 80, height: 80, borderRadius: 40,
                backgroundColor: lc + '22', borderWidth: 2.5, borderColor: lc + '88',
                alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 32, fontWeight: '900', color: lc }}>{initial}</Text>
              </View>
            </PulseLoop>

            <View style={{ alignItems: 'center', gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ fontSize: 22, fontWeight: '900', color: C.text }}>{entry.name}</Text>
                <FlagImg code={entry.nationality} size={20}/>
              </View>
              {isMe && (
                <Text style={{ fontSize: 11, color: C.muted, fontWeight: '700' }}>To Ty</Text>
              )}
            </View>

            {/* Liga + XP */}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ backgroundColor: lc + '18', borderWidth: 1.5, borderColor: lc + '55',
                borderRadius: 12, paddingVertical: 8, paddingHorizontal: 16, alignItems: 'center', gap: 2 }}>
                <Text style={{ fontSize: 18, fontWeight: '900', color: lc }}>{league.name}</Text>
                <Text style={{ fontSize: 9, fontWeight: '800', color: C.muted,
                  textTransform: 'uppercase', letterSpacing: 1 }}>Liga</Text>
              </View>
              <View style={{ backgroundColor: C.surface, borderWidth: 1.5, borderColor: lc + '55',
                borderRadius: 12, paddingVertical: 8, paddingHorizontal: 16, alignItems: 'center', gap: 2 }}>
                <Text style={{ fontSize: 18, fontWeight: '900', color: lc }}>{entry.xp}</Text>
                <Text style={{ fontSize: 9, fontWeight: '800', color: C.muted,
                  textTransform: 'uppercase', letterSpacing: 1 }}>XP</Text>
              </View>
            </View>

            {/* Obserwujący / Obserwuje */}
            <View style={{ flexDirection: 'row', width: '100%', marginTop: 4 }}>
              <View style={{ flex: 1, alignItems: 'center', paddingVertical: 12,
                backgroundColor: C.surface, borderRadius: 14, marginRight: 6,
                borderWidth: 1, borderColor: C.border }}>
                {loading ? <ActivityIndicator size="small" color={C.muted}/> : (
                  <Text style={{ fontSize: 26, fontWeight: '900', color: C.text }}>{followersCount ?? '—'}</Text>
                )}
                <Text style={{ fontSize: 10, fontWeight: '700', color: C.muted, marginTop: 2 }}>obserwujących</Text>
              </View>
              <View style={{ flex: 1, alignItems: 'center', paddingVertical: 12,
                backgroundColor: C.surface, borderRadius: 14, marginLeft: 6,
                borderWidth: 1, borderColor: C.border }}>
                {loading ? <ActivityIndicator size="small" color={C.muted}/> : (
                  <Text style={{ fontSize: 26, fontWeight: '900', color: C.text }}>{followingCount ?? '—'}</Text>
                )}
                <Text style={{ fontSize: 10, fontWeight: '700', color: C.muted, marginTop: 2 }}>obserwuje</Text>
              </View>
            </View>

            {/* Przycisk follow — tylko dla innych */}
            {!isMe && myProfile && (
              <TouchableOpacity onPress={handleFollow}
                style={{ width: '100%', paddingVertical: 14, borderRadius: 16, alignItems: 'center',
                  backgroundColor: isFollowing ? C.surface : lc,
                  borderWidth: 1.5, borderColor: isFollowing ? C.border : lc }}>
                <Text style={{ fontSize: 15, fontWeight: '900',
                  color: isFollowing ? C.muted : '#000' }}>
                  {isFollowing ? 'Przestań obserwować' : '+ Obserwuj'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

export default function RanksScreen() {
  const { colors: C } = useTheme();
  const { profile, loading: profileLoading, saveFollowing } = useProfile();
  const [board, setBoard]               = useState([]);
  const [boardLoading, setBoardLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState(null);

  const xp     = profile?.xp ?? 0;
  const league = currentLeague(xp);
  const next   = nextLeague(xp);
  const lc     = league.color;

  useEffect(() => {
    async function fetchBoard() {
      if (_boardCache) { setBoard(_boardCache); setBoardLoading(false); return; }

      setBoardLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      const { data: xpRows }   = await supabase
        .from('user_xp').select('user_id, total_xp').order('total_xp', { ascending: false });

      if (!xpRows?.length) { setBoardLoading(false); return; }

      const { data: userRows } = await supabase
        .from('users').select('id, username, email, nationality, avatar_url')
        .in('id', xpRows.map(r => r.user_id));

      const userMap = {};
      (userRows || []).forEach(u => { userMap[u.id] = u; });

      const mapped = xpRows.map(r => {
        const u    = userMap[r.user_id];
        const name = u?.username || u?.email?.split('@')[0] || 'Anonim';
        return {
          id:          r.user_id,
          name,
          xp:          r.total_xp,
          you:         r.user_id === user?.id,
          nationality: u?.nationality ?? null,
        };
      });
      _boardCache = mapped;
      setBoard(mapped);
      setBoardLoading(false);
    }
    fetchBoard();
  }, []);

  const loading = profileLoading || boardLoading;

  const card = {
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: lc + '55',
    borderRadius: 20,
    padding: 18,
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* Topbar */}
      <View style={{ paddingTop: 52, paddingHorizontal: 20, paddingBottom: 14,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontSize: 32, fontWeight: '900', color: C.text, letterSpacing: -1 }}>Rangi</Text>
          <View style={{ width: 32, height: 3, borderRadius: 2, backgroundColor: lc, marginTop: 6 }}/>
        </View>
        {xp > 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6,
            borderWidth: 2, borderColor: lc, borderRadius: 20,
            paddingVertical: 6, paddingHorizontal: 12,
            backgroundColor: lc + '18' }}>
            <PulseLoop min={0.92} max={1.08} duration={1400}>
              <TierIcon id={league.icon} color={lc} size={18}/>
            </PulseLoop>
            <Text style={{ fontSize: 13, fontWeight: '900', color: lc }}>{league.name}</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100, gap: 14 }}>
        {loading ? (
          <ActivityIndicator color={lc} style={{ marginTop: 40 }}/>
        ) : xp === 0 ? (

          <View style={{ ...card, alignItems: 'center', gap: 14, marginTop: 24 }}>
            <View style={{ opacity: 0.2 }}>
              <TierIcon id="cell" color={C.muted} size={80} C={C}/>
            </View>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.text, textAlign: 'center' }}>
              Ligi sa zablokowane
            </Text>
            <Text style={{ fontSize: 14, color: C.muted, textAlign: 'center', lineHeight: 22 }}>
              Ukonczysz pierwsza lekcje, zeby dolaczyc do ligi.
            </Text>
          </View>

        ) : (
          <>
            {/* ── Twoja liga + progress ── */}
            <View style={card}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                <PulseLoop min={0.95} max={1.05} duration={2000}>
                  <TierIcon id={league.icon} color={lc} size={72}/>
                </PulseLoop>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 10, fontWeight: '700', textTransform: 'uppercase',
                    letterSpacing: 1.5, color: C.muted, marginBottom: 3 }}>Twoja liga</Text>
                  <Text style={{ fontSize: 30, fontWeight: '900', color: lc }}>{league.name}</Text>
                  <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{xp} XP zdobyte</Text>
                  {next && (
                    <>
                      <Text style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
                        Do <Text style={{ color: next.color, fontWeight: '900' }}>{next.name}</Text>:{' '}
                        {next.minXp - xp} XP
                      </Text>
                      <XpBar value={xp - league.minXp} max={next.minXp - league.minXp} color={lc}/>
                    </>
                  )}
                </View>
              </View>
            </View>

            {/* ── Wszystkie ligi — poziomo ── */}
            <View style={{ backgroundColor: C.surface, borderWidth: 2,
              borderColor: C.border, borderRadius: 20, padding: 16 }}>
              <Text style={{ fontSize: 10, fontWeight: '800', textTransform: 'uppercase',
                letterSpacing: 1.5, color: C.muted, marginBottom: 14 }}>Wszystkie ligi</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 10 }}>
                {LEAGUES.map(l => {
                  const active  = l.name === league.name;
                  const reached = xp >= l.minXp;
                  return (
                    <PressScale key={l.name} pressedScale={0.91} tension={300} friction={10}>
                    <View style={{
                      width: 90,
                      backgroundColor: active ? l.color + '22' : C.bg,
                      borderWidth: active ? 2 : 1.5,
                      borderColor: reached ? l.color + '99' : C.border,
                      borderRadius: 16,
                      padding: 12,
                      alignItems: 'center',
                      gap: 6,
                    }}>
                      <TierIcon id={l.icon} color={l.color} size={44} inactive={!reached} C={C}/>
                      <Text style={{ fontSize: 12, fontWeight: '900',
                        color: reached ? l.color : C.muted }}>{l.name}</Text>
                      <Text style={{ fontSize: 10, color: C.muted, fontWeight: '600' }}>
                        {l.minXp} XP
                      </Text>
                      {active && (
                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: l.color }}/>
                      )}
                    </View>
                    </PressScale>
                  );
                })}
              </ScrollView>
            </View>

            {/* ── Tabela wynikow ── */}
            {board.length > 0 && (
              <View style={{ backgroundColor: C.surface, borderWidth: 2,
                borderColor: lc + '55', borderRadius: 20, overflow: 'hidden' }}>

                <View style={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 10 }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', textTransform: 'uppercase',
                    letterSpacing: 1.5, color: C.muted }}>
                    Tabela wynikow
                  </Text>
                </View>

                {board.map((entry, i) => {
                  const pL     = currentLeague(entry.xp);
                  const isYou  = entry.you;
                  const rank   = i + 1;
                  const medal  = rank === 1 ? '#F0A500' : rank === 2 ? '#B8C4CC' : rank === 3 ? '#CD7F32' : null;

                  return (
                    <TouchableOpacity key={i} onPress={() => setSelectedEntry(entry)}
                      activeOpacity={0.75}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        paddingVertical: 14,
                        paddingHorizontal: 16,
                        backgroundColor: isYou ? lc + '22' : 'transparent',
                        borderLeftWidth: isYou ? 4 : 0,
                        borderLeftColor: isYou ? lc : 'transparent',
                        borderTopWidth: 1,
                        borderTopColor: C.border,
                      }}>
                      {/* Numer */}
                      <View style={{ width: 28, alignItems: 'center' }}>
                        {medal ? (
                          <FloatLoop distance={5} duration={1600 + rank * 200}>
                            <View style={{ width: 26, height: 26, borderRadius: 13,
                              backgroundColor: medal, alignItems: 'center', justifyContent: 'center' }}>
                              <Text style={{ fontSize: 12, fontWeight: '900', color: '#000' }}>{rank}</Text>
                            </View>
                          </FloatLoop>
                        ) : (
                          <FloatLoop distance={2} duration={2400}>
                            <Text style={{ fontSize: 14, fontWeight: '900', color: C.muted }}>{rank}</Text>
                          </FloatLoop>
                        )}
                      </View>

                      {/* Flaga */}
                      <FloatLoop distance={2} duration={2600}>
                        <FlagImg code={entry.nationality} size={22}/>
                      </FloatLoop>

                      {/* Nazwa */}
                      <FloatLoop distance={2} duration={2800} style={{ flex: 1 }}>
                        <Text numberOfLines={1} style={{
                          fontSize: 15,
                          fontWeight: isYou ? '900' : '700',
                          color: isYou ? lc : C.text,
                        }}>
                          {entry.name}
                        </Text>
                      </FloatLoop>

                      {/* Liga gracza */}
                      <View style={{ backgroundColor: pL.color + '22', borderRadius: 8,
                        paddingVertical: 2, paddingHorizontal: 7,
                        borderWidth: 1, borderColor: pL.color + '55' }}>
                        <Text style={{ fontSize: 10, fontWeight: '800', color: pL.color }}>
                          {pL.name}
                        </Text>
                      </View>

                      {/* XP */}
                      <FloatLoop distance={3} duration={2000}>
                        <Text style={{ fontSize: 15, fontWeight: '900',
                          color: isYou ? lc : pL.color, minWidth: 50, textAlign: 'right' }}>
                          {entry.xp}
                        </Text>
                      </FloatLoop>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <UserProfileModal
        visible={!!selectedEntry}
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
        myProfile={profile}
        onFollowChange={(next) => {
          saveFollowing(next);
          _boardCache = null;
        }}
        C={C}
      />

    </View>
  );
}
