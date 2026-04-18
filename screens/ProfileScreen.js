import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Switch, ActivityIndicator, Image, Alert, Modal, FlatList,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Circle, Line, Path, Rect, Polygon } from 'react-native-svg';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../theme/ThemeContext';
import { useProfile, clearProfileCache } from '../lib/useProfile';
import { supabase, SUPABASE_URL } from '../lib/supabase';
import { COUNTRIES } from '../lib/countries';
import {
  requestNotificationPermission,
  scheduleDailyNotification,
  cancelDailyNotification,
  isDailyNotificationScheduled,
} from '../lib/notifications';


// ─ FLAG IMAGE (circle-flags by HatScripts, MIT) ─────────
function FlagImg({ code, size = 18 }) {
  if (!code) return null;
  return (
    <Image
      source={{ uri: `https://hatscripts.github.io/circle-flags/flags/${code.toLowerCase()}.svg` }}
      style={{ width: size, height: size, borderRadius: size / 2 }}
    />
  );
}

// ─ HELPERS ──────────────────────────────────────────────
function memberSince(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const months = ['stycznia','lutego','marca','kwietnia','maja','czerwca',
    'lipca','sierpnia','września','października','listopada','grudnia'];
  return `Członek od ${months[d.getMonth()]} ${d.getFullYear()}`;
}

// ─ LEAGUE ───────────────────────────────────────────────
const LEAGUES = [
  { name:'Cell',   color:'#00aa44', minXp:0    },
  { name:'Tissue', color:'#4a9ee8', minXp:100  },
  { name:'Organ',  color:'#b060ff', minXp:300  },
  { name:'System', color:'#ffcc00', minXp:700  },
  { name:'Genome', color:'#cc2200', minXp:1500 },
];
function currentLeague(xp) {
  let l = LEAGUES[0];
  for (const ll of LEAGUES) { if (xp >= ll.minXp) l = ll; }
  return l;
}
function nextLeague(xp) { return LEAGUES.find(l => l.minXp > xp) || null; }

function LeagueIcon({ color, size = 20 }) {
  const sw = size * 0.1, cx = size / 2;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      <Rect x={size*0.1} y={size*0.1} width={size*0.8} height={size*0.8} rx={size*0.22}
        stroke={color} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.2} stroke={color} strokeWidth={sw}/>
      <Circle cx={cx} cy={cx} r={size*0.07} fill={color}/>
    </Svg>
  );
}

// ─ ACTIVITY CHART ───────────────────────────────────────
function ActivityChart({ lessonProgress, streak, C }) {
  const activityMap = useMemo(() => {
    const map = {};
    (lessonProgress || []).forEach(lp => {
      if (!lp.completed_at) return;
      const day = lp.completed_at.split('T')[0];
      map[day] = (map[day] || 0) + 1;
    });
    return map;
  }, [lessonProgress]);

  const days = useMemo(() => {
    const DAY = ['Nd','Pn','Wt','Śr','Cz','Pt','Sb'];
    return Array.from({ length:7 }, (_, i) => {
      const d   = new Date(Date.now() - (6 - i) * 86_400_000);
      const key = d.toISOString().split('T')[0];
      return { key, label:DAY[d.getDay()], count:activityMap[key] || 0, isToday:i===6 };
    });
  }, [activityMap]);

  const maxCount = Math.max(...days.map(d => d.count), 1);
  const W = 290, H = 80, PAD = 6;
  const barW  = (W - PAD * 2 - 6 * 6) / 7;
  const hasAny = days.some(d => d.count > 0);

  return (
    <View style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
      borderRadius:20, padding:16 }}>
      <View style={{ flexDirection:'row', alignItems:'center',
        justifyContent:'space-between', marginBottom:12 }}>
        <Text style={{ fontSize:12, fontWeight:'800', color:C.text }}>
          Aktywność · ostatnie 7 dni
        </Text>
        <View style={{ flexDirection:'row', alignItems:'center', gap:5 }}>
          <Svg width={9} height={13} viewBox="0 0 9 13">
            <Path d="M5.5 0L2 6H5L2.5 13L9 5H5.5L7 0Z" fill={C.red}/>
          </Svg>
          <Text style={{ fontSize:13, fontWeight:'900', color:C.red }}>{streak}</Text>
          <Text style={{ fontSize:10, color:C.muted }}>streak</Text>
        </View>
      </View>

      {!hasAny ? (
        <View style={{ alignItems:'center', paddingVertical:20 }}>
          <Text style={{ fontSize:11, color:C.muted }}>
            Brak aktywności — ukończ pierwszą lekcję!
          </Text>
        </View>
      ) : (
        <>
          <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
            {days.map((d, i) => {
              const x  = PAD + i * (barW + 6);
              const bh = Math.max(4, (d.count / maxCount) * (H - 12));
              const y  = H - bh;
              return (
                <React.Fragment key={d.key}>
                  {d.count > 0 && (
                    <Rect x={x} y={4} width={barW} height={H-8} rx={barW*0.3} fill={C.green + '15'}/>
                  )}
                  {d.count > 0 && (
                    <Rect x={x} y={y} width={barW} height={bh} rx={barW*0.3} fill={C.green}/>
                  )}
                  {d.isToday && d.count === 0 && (
                    <Rect x={x} y={H-3} width={barW} height={3} rx={1.5} fill={C.border}/>
                  )}
                </React.Fragment>
              );
            })}
          </Svg>
          <View style={{ flexDirection:'row', marginTop:4 }}>
            {days.map((d) => (
              <View key={d.key} style={{ width:barW+6, alignItems:'center' }}>
                <Text style={{ fontSize:9, fontWeight:'700',
                  color:d.isToday ? C.text : C.muted, opacity:d.isToday ? 1 : 0.7 }}>
                  {d.isToday ? 'Dziś' : d.label}
                </Text>
              </View>
            ))}
          </View>
        </>
      )}

      <View style={{ flexDirection:'row', alignItems:'center', gap:6,
        marginTop:10, paddingTop:10, borderTopWidth:1, borderTopColor:C.border }}>
        <View style={{ width:8, height:8, borderRadius:4, backgroundColor:C.green }}/>
        <Text style={{ fontSize:9, color:C.muted, fontWeight:'600' }}>Lekcje</Text>
        <Text style={{ fontSize:9, color:C.muted, marginLeft:'auto' }}>
          {days.reduce((s, d) => s + d.count, 0)} w tym tygodniu
        </Text>
      </View>
    </View>
  );
}

// ─ NATIONALITY PICKER ───────────────────────────────────
function NationalityPicker({ visible, current, onSelect, onClose, C }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const filtered = q
    ? COUNTRIES.filter(c =>
        c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
    : COUNTRIES;

  const renderItem = ({ item: c }) => (
    <TouchableOpacity
      onPress={() => { onSelect(c.code); setQuery(''); }}
      style={{ flexDirection:'row', alignItems:'center', gap:12,
        paddingVertical:11, paddingHorizontal:16,
        borderBottomWidth:1, borderBottomColor:C.border,
        backgroundColor: c.code === current ? C.surface2 : 'transparent' }}>
      <View style={{ width:36, alignItems:'center' }}>
        <FlagImg code={c.code} size={22} />
      </View>
      <Text style={{ fontSize:14, fontWeight:'700', color:C.text, flex:1 }}>{c.name}</Text>
      {c.code === current
        ? <Text style={{ fontSize:13, color:C.green, fontWeight:'900' }}>✓</Text>
        : <Text style={{ fontSize:11, color:C.muted }}>{c.code}</Text>}
    </TouchableOpacity>
  );

  const header = current ? (
    <TouchableOpacity onPress={() => { onSelect(null); setQuery(''); }}
      style={{ flexDirection:'row', alignItems:'center', gap:12,
        paddingVertical:12, paddingHorizontal:16,
        borderBottomWidth:1, borderBottomColor:C.border }}>
      <View style={{ width:32, alignItems:'center' }}>
        <Text style={{ fontSize:16, color:C.muted, fontWeight:'800' }}>✕</Text>
      </View>
      <Text style={{ fontSize:14, color:C.muted, fontWeight:'600' }}>Usuń kraj</Text>
    </TouchableOpacity>
  ) : null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'flex-end' }}>
        <View style={{ backgroundColor:C.bg, borderTopLeftRadius:28, borderTopRightRadius:28,
          paddingTop:16, maxHeight:'85%', flex:1, marginTop:'15%' }}>
          <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between',
            paddingHorizontal:20, paddingBottom:12, borderBottomWidth:1, borderBottomColor:C.border }}>
            <Text style={{ fontSize:16, fontWeight:'900', color:C.text }}>Wybierz kraj</Text>
            <TouchableOpacity onPress={() => { onClose(); setQuery(''); }}
              style={{ width:32, height:32, borderRadius:16, backgroundColor:C.surface2,
                alignItems:'center', justifyContent:'center' }}>
              <Text style={{ fontSize:16, color:C.muted }}>✕</Text>
            </TouchableOpacity>
          </View>
          <View style={{ paddingHorizontal:16, paddingVertical:10 }}>
            <TextInput
              value={query} onChangeText={setQuery}
              style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
                borderRadius:12, paddingHorizontal:14, paddingVertical:10,
                fontSize:14, color:C.text }}
              placeholder="Szukaj kraju…" placeholderTextColor={C.muted}
              autoCapitalize="none" autoCorrect={false}
            />
          </View>
          <FlatList
            data={filtered}
            keyExtractor={c => c.code}
            renderItem={renderItem}
            ListHeaderComponent={header}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        </View>
      </View>
    </Modal>
  );
}

// ─ SI ICONS ─────────────────────────────────────────────
const SI = {
  Moon:  ({ c }) => <Svg width="20" height="20" viewBox="0 0 20 20" fill="none"><Path d="M15 10.5A6.5 6.5 0 0 1 8 4a6.5 6.5 0 1 0 7 6.5z" fill={c}/></Svg>,
  Sun:   ({ c }) => <Svg width="20" height="20" viewBox="0 0 20 20" fill="none"><Circle cx="10" cy="10" r="3.5" fill={c}/>{[0,45,90,135,180,225,270,315].map((deg,i)=>{const r=Math.PI*deg/180,x1=10+Math.cos(r)*5.5,y1=10+Math.sin(r)*5.5,x2=10+Math.cos(r)*7.5,y2=10+Math.sin(r)*7.5;return <Line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth="1.5" strokeLinecap="round"/>})}</Svg>,
  Lock:  ({ c }) => <Svg width="20" height="20" viewBox="0 0 20 20" fill="none"><Rect x="4" y="9" width="12" height="9" rx="2.5" stroke={c} strokeWidth="1.4" fill="none"/><Path d="M7 9 L7 6.5 C7 4.5 13 4.5 13 6.5 L13 9" stroke={c} strokeWidth="1.4" strokeLinecap="round" fill="none"/><Circle cx="10" cy="13.5" r="1.5" fill={c}/></Svg>,
  Mail:  ({ c }) => <Svg width="20" height="20" viewBox="0 0 20 20" fill="none"><Rect x="2" y="5" width="16" height="11" rx="2" stroke={c} strokeWidth="1.4" fill="none"/><Path d="M2 7 L10 12 L18 7" stroke={c} strokeWidth="1.4" strokeLinecap="round" fill="none"/></Svg>,
  Trash: ({ c }) => <Svg width="20" height="20" viewBox="0 0 20 20" fill="none"><Line x1="3" y1="6" x2="17" y2="6" stroke={c} strokeWidth="1.4" strokeLinecap="round"/><Path d="M8 6 L8 4 L12 4 L12 6" stroke={c} strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/><Path d="M5 6 L6 17 L14 17 L15 6" stroke={c} strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round"/><Line x1="10" y1="9" x2="10" y2="14" stroke={c} strokeWidth="1.4" strokeLinecap="round"/></Svg>,
  Door:  ({ c }) => <Svg width="20" height="20" viewBox="0 0 20 20" fill="none"><Rect x="5" y="2" width="9" height="16" rx="1.5" stroke={c} strokeWidth="1.4" fill="none"/><Circle cx="12" cy="10" r="1" fill={c}/><Line x1="14" y1="8" x2="18" y2="10" stroke={c} strokeWidth="1.4" strokeLinecap="round"/><Line x1="14" y1="12" x2="18" y2="10" stroke={c} strokeWidth="1.4" strokeLinecap="round"/></Svg>,
};

// ─ SETTINGS SCREEN ──────────────────────────────────────
function SettingsScreen({ onBack, onSignOut, isDark, onToggleDark, C }) {
  const [view,          setView]          = useState('main');
  const [notifications, setNotifications] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  useEffect(() => {
    isDailyNotificationScheduled().then(setNotifications);
  }, []);

  async function handleToggleNotifications(value) {
    if (value) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert('Brak uprawnień', 'Włącz powiadomienia w ustawieniach systemu dla aplikacji Spina.');
        return;
      }
      await scheduleDailyNotification(9, 0);
    } else {
      await cancelDailyNotification();
    }
    setNotifications(value);
  }

  const [newPass,       setNewPass]       = useState('');
  const [passMsg,       setPassMsg]       = useState('');
  const [passSaving,    setPassSaving]    = useState(false);
  const [newEmail,      setNewEmail]      = useState('');
  const [emailMsg,      setEmailMsg]      = useState('');
  const [emailSaving,   setEmailSaving]   = useState(false);

  async function handleChangePassword() {
    if (!newPass || newPass.length < 6) { setPassMsg('Hasło musi mieć min. 6 znaków.'); return; }
    setPassSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPass });
    setPassSaving(false);
    if (error) setPassMsg('Błąd: ' + error.message);
    else { setPassMsg('Hasło zostało zmienione!'); setNewPass(''); }
  }

  async function handleChangeEmail() {
    if (!newEmail || !newEmail.includes('@')) { setEmailMsg('Podaj poprawny adres e-mail.'); return; }
    setEmailSaving(true);
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    setEmailSaving(false);
    if (error) setEmailMsg('Błąd: ' + error.message);
    else { setEmailMsg('Link weryfikacyjny wysłany na nowy adres.'); setNewEmail(''); }
  }

  const tc = { false: C.surface2, true: '#00aa44' };
  const ic = C.bone;

  const SRow = ({ icon, label, right, danger, last, onPress }) => (
    <TouchableOpacity onPress={onPress} disabled={!onPress}
      style={{ flexDirection:'row', alignItems:'center', gap:10, paddingVertical:12,
        borderBottomWidth:last ? 0 : 1, borderBottomColor:C.border }}>
      <View style={{ width:24, alignItems:'center' }}>{icon}</View>
      <Text style={{ flex:1, fontSize:14, fontWeight:'700',
        color:danger ? C.red : C.text }}>{label}</Text>
      {right ?? (onPress && <Text style={{ fontSize:14, color:C.muted }}>›</Text>)}
    </TouchableOpacity>
  );

  const Section = ({ title, children }) => (
    <View style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
      borderRadius:20, padding:16, marginBottom:12 }}>
      <Text style={{ fontSize:10, fontWeight:'800', color:C.muted,
        textTransform:'uppercase', letterSpacing:1.2, marginBottom:8 }}>
        {title}
      </Text>
      {children}
    </View>
  );

  const Back = ({ label }) => (
    <View style={{ flexDirection:'row', alignItems:'center', gap:12,
      paddingTop:52, paddingHorizontal:16, paddingBottom:14 }}>
      <TouchableOpacity onPress={() => { setView('main'); setPassMsg(''); setEmailMsg(''); }}
        style={{ width:36, height:36, backgroundColor:C.surface2, borderWidth:1,
          borderColor:C.border, borderRadius:10, alignItems:'center', justifyContent:'center' }}>
        <Text style={{ color:C.text, fontSize:20 }}>‹</Text>
      </TouchableOpacity>
      <Text style={{ fontSize:18, fontWeight:'900', color:C.text }}>{label}</Text>
    </View>
  );

  if (view === 'password') return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <Back label="Zmień hasło"/>
      <View style={{ padding:16, gap:12 }}>
        <TextInput value={newPass} onChangeText={setNewPass}
          style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
            borderRadius:14, padding:14, fontSize:14, color:C.text }}
          placeholder="Nowe hasło (min. 6 znaków)" placeholderTextColor={C.muted}
          secureTextEntry autoCapitalize="none"/>
        {!!passMsg && <Text style={{ fontSize:12, color:passMsg.includes('Błąd') ? C.red : C.green, fontWeight:'600', paddingHorizontal:4 }}>{passMsg}</Text>}
        <TouchableOpacity onPress={handleChangePassword}
          style={[{ backgroundColor:C.green, borderRadius:14, padding:14, alignItems:'center' },
            (passSaving || !newPass) && { opacity:0.4 }]}
          disabled={passSaving || !newPass}>
          {passSaving ? <ActivityIndicator color="#fff"/> : <Text style={{ fontSize:14, fontWeight:'800', color:'#fff' }}>Zapisz nowe hasło</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );

  if (view === 'email') return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <Back label="Zmień e-mail"/>
      <View style={{ padding:16, gap:12 }}>
        <TextInput value={newEmail} onChangeText={setNewEmail}
          style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
            borderRadius:14, padding:14, fontSize:14, color:C.text }}
          placeholder="Nowy adres e-mail" placeholderTextColor={C.muted}
          keyboardType="email-address" autoCapitalize="none"/>
        {!!emailMsg && <Text style={{ fontSize:12, color:emailMsg.includes('Błąd') ? C.red : C.green, fontWeight:'600', paddingHorizontal:4 }}>{emailMsg}</Text>}
        <TouchableOpacity onPress={handleChangeEmail}
          style={[{ backgroundColor:C.green, borderRadius:14, padding:14, alignItems:'center' },
            (emailSaving || !newEmail) && { opacity:0.4 }]}
          disabled={emailSaving || !newEmail}>
          {emailSaving ? <ActivityIndicator color="#fff"/> : <Text style={{ fontSize:14, fontWeight:'800', color:'#fff' }}>Zapisz nowy e-mail</Text>}
        </TouchableOpacity>
        <Text style={{ fontSize:11, color:C.muted, textAlign:'center', lineHeight:18 }}>
          Wyślemy link weryfikacyjny na nowy adres.{'\n'}Zmiana wejdzie w życie po kliknięciu linku.
        </Text>
      </View>
    </View>
  );

  if (view === 'deleteConfirm') return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <Back label="Usuń konto"/>
      <View style={{ padding:16, gap:12 }}>
        <View style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
          borderRadius:20, padding:20, alignItems:'center', gap:12 }}>
          <Text style={{ fontSize:32 }}>⚠️</Text>
          <Text style={{ fontSize:16, fontWeight:'900', color:C.text, textAlign:'center' }}>
            Tej operacji nie można cofnąć
          </Text>
          <Text style={{ fontSize:13, color:C.muted, textAlign:'center', lineHeight:20 }}>
            Wszystkie Twoje dane, postępy, XP i streak zostaną trwale usunięte.
          </Text>
        </View>
        <TouchableOpacity onPress={onSignOut}
          style={{ backgroundColor:C.red, borderRadius:14, padding:14, alignItems:'center' }}>
          <Text style={{ fontSize:14, fontWeight:'800', color:'#fff' }}>Usuń moje konto</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setView('main')}
          style={{ backgroundColor:C.surface2, borderWidth:1, borderColor:C.border,
            borderRadius:14, padding:14, alignItems:'center' }}>
          <Text style={{ fontSize:14, fontWeight:'800', color:C.text }}>Anuluj</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <View style={{ flexDirection:'row', alignItems:'center', gap:12,
        paddingTop:52, paddingHorizontal:16, paddingBottom:14 }}>
        <TouchableOpacity onPress={onBack}
          style={{ width:36, height:36, backgroundColor:C.surface2, borderWidth:1,
            borderColor:C.border, borderRadius:10, alignItems:'center', justifyContent:'center' }}>
          <Text style={{ color:C.text, fontSize:20 }}>‹</Text>
        </TouchableOpacity>
        <Text style={{ fontSize:18, fontWeight:'900', color:C.text }}>Ustawienia</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:40, gap:12 }}>
        <Section title="Wygląd">
          <SRow last
            icon={isDark ? <SI.Moon c={ic}/> : <SI.Sun c={ic}/>}
            label={isDark ? 'Ciemny motyw' : 'Jasny motyw'}
            right={<Switch value={isDark} onValueChange={onToggleDark} trackColor={tc} thumbColor="#fff"/>}
          />
        </Section>
        <Section title="Powiadomienia">
          <SRow last
            icon={<Svg width="20" height="20" viewBox="0 0 20 20" fill="none"><Path d="M10 2.5 C7 2.5 5 5 5 8 L5 13 L3 15 L17 15 L15 13 L15 8 C15 5 13 2.5 10 2.5Z" stroke={ic} strokeWidth="1.4" strokeLinejoin="round" fill="none"/><Path d="M8 15 Q8 17.5 10 17.5 Q12 17.5 12 15" stroke={ic} strokeWidth="1.4" strokeLinecap="round" fill="none"/></Svg>}
            label="Powiadomienia dzienne"
            right={<Switch value={notifications} onValueChange={handleToggleNotifications} trackColor={tc} thumbColor="#fff"/>}
          />
        </Section>
        <Section title="Konto">
          <SRow icon={<SI.Lock c={ic}/>}  label="Zmień hasło"  onPress={() => setView('password')}/>
          <SRow icon={<SI.Mail c={ic}/>}  label="Zmień e-mail" onPress={() => setView('email')}/>
          <SRow last danger icon={<SI.Trash c={C.red}/>} label="Usuń konto" onPress={() => setView('deleteConfirm')}/>
        </Section>
        {!logoutConfirm ? (
          <TouchableOpacity onPress={() => setLogoutConfirm(true)}
            style={{ flexDirection:'row', alignItems:'center', gap:12,
              backgroundColor:isDark ? '#2a0808' : '#fff0ee',
              borderWidth:1, borderColor:'#5a1010', borderRadius:16, padding:14 }}>
            <SI.Door c={C.red}/>
            <Text style={{ fontSize:14, fontWeight:'800', color:C.red }}>Wyloguj się</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ backgroundColor:isDark ? '#2a0808' : '#fff0ee',
            borderWidth:1, borderColor:C.red, borderRadius:16, padding:16 }}>
            <Text style={{ fontSize:13, fontWeight:'700', color:C.text, marginBottom:12, textAlign:'center' }}>
              Na pewno chcesz się wylogować?
            </Text>
            <View style={{ flexDirection:'row', gap:8 }}>
              <TouchableOpacity onPress={() => setLogoutConfirm(false)}
                style={{ flex:1, backgroundColor:C.surface2, borderWidth:1, borderColor:C.border, borderRadius:12, padding:10, alignItems:'center' }}>
                <Text style={{ fontSize:13, fontWeight:'800', color:C.text }}>Anuluj</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onSignOut}
                style={{ flex:1, backgroundColor:C.red, borderRadius:12, padding:10, alignItems:'center' }}>
                <Text style={{ fontSize:13, fontWeight:'800', color:'#fff' }}>Wyloguj</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        <Text style={{ textAlign:'center', fontSize:11, color:C.muted, paddingVertical:8 }}>
          Spina v0.1.0 · beta
        </Text>
      </ScrollView>
    </View>
  );
}

// ─ SOCIAL SECTION ───────────────────────────────────────
function SocialSection({ C, following, setFollowing, onSave, myUserId }) {
  const [tab,        setTab]        = useState('following'); // 'following' | 'followers'
  const [addingOpen, setAddingOpen] = useState(false);
  const [query,      setQuery]      = useState('');
  const [allUsers,   setAllUsers]   = useState([]);
  const [searching,  setSearching]  = useState(false);
  const [searchMsg,  setSearchMsg]  = useState('');
  const [followers,  setFollowers]  = useState([]);
  const [follLoading,setFollLoading]= useState(false);

  const results = query.trim().length > 0
    ? allUsers.filter(u => {
        const q = query.trim().toLowerCase();
        return (u.username || '').toLowerCase().includes(q)
            || (u.email    || '').toLowerCase().includes(q);
      })
    : allUsers;

  async function loadUsers() {
    setSearching(true); setSearchMsg('');
    const { data, error } = await supabase
      .from('users').select('id, username, email, nationality').limit(100);
    setSearching(false);
    if (error) { setSearchMsg('Błąd: ' + error.message); return; }
    setAllUsers(data || []);
  }

  async function loadFollowers() {
    if (!myUserId) return;
    setFollLoading(true);
    const { data } = await supabase
      .from('users')
      .select('id, username, nationality')
      .like('following', `%${myUserId}%`);
    setFollowers(data || []);
    setFollLoading(false);
  }

  useEffect(() => {
    if (tab === 'followers') loadFollowers();
  }, [tab, myUserId]);

  function follow(user) {
    const name = user.username || user.email?.split('@')[0] || 'Użytkownik';
    if (!following.find(f => f.id === user.id)) {
      const next = [...following, { id: user.id, name, nationality: user.nationality ?? null }];
      setFollowing(next); onSave(next);
    }
    setQuery(''); setSearchMsg(''); setAddingOpen(false);
  }

  function unfollow(id) {
    const next = following.filter(f => f.id !== id);
    setFollowing(next); onSave(next);
  }

  const ACCENT_COLORS = ['#cc2200', '#ffcc00', '#4a9ee8', '#b060ff', '#00aa44'];
  const accentFor = (id) => ACCENT_COLORS[Math.abs(id.charCodeAt(0) + id.charCodeAt(4)) % ACCENT_COLORS.length];

  function UserRow({ id, name, nationality, onAction, actionLabel, actionColor }) {
    const color = accentFor(id || 'x');
    return (
      <View style={{ flexDirection:'row', alignItems:'center', paddingVertical:10, gap:0 }}>
        {/* pionowy pasek */}
        <View style={{ width:3, height:38, borderRadius:2, backgroundColor:color, marginRight:10 }}/>
        <View style={{ width:36, height:36, borderRadius:18,
          backgroundColor: color + '22', borderWidth:1, borderColor: color + '55',
          alignItems:'center', justifyContent:'center', marginRight:10 }}>
          <Text style={{ fontSize:14, fontWeight:'900', color }}>{(name||'?').charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex:1 }}>
          <View style={{ flexDirection:'row', alignItems:'center', gap:6 }}>
            <Text style={{ fontSize:13, fontWeight:'800', color:C.text }}>{name || '?'}</Text>
            <FlagImg code={nationality} size={13} />
          </View>
        </View>
        {onAction && (
          <TouchableOpacity onPress={onAction}
            style={{ borderWidth:1, borderColor: actionColor || C.border, borderRadius:8,
              paddingVertical:3, paddingHorizontal:8 }}>
            <Text style={{ fontSize:11, fontWeight:'700', color: actionColor || C.muted }}>{actionLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  return (
    <View style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border, borderRadius:20, padding:16 }}>

      {/* Nagłówek z zakładkami */}
      <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
        <View style={{ flexDirection:'row', gap:4 }}>
          <TouchableOpacity onPress={() => { setTab('following'); setAddingOpen(false); }}
            style={{ paddingVertical:5, paddingHorizontal:12, borderRadius:100,
              backgroundColor: tab === 'following' ? C.text : C.surface2,
              borderWidth:1, borderColor: tab === 'following' ? C.text : C.border }}>
            <Text style={{ fontSize:11, fontWeight:'800', color: tab === 'following' ? C.bg : C.muted }}>
              Obserwuję {following.length > 0 ? `· ${following.length}` : ''}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setTab('followers'); setAddingOpen(false); }}
            style={{ paddingVertical:5, paddingHorizontal:12, borderRadius:100,
              backgroundColor: tab === 'followers' ? C.text : C.surface2,
              borderWidth:1, borderColor: tab === 'followers' ? C.text : C.border }}>
            <Text style={{ fontSize:11, fontWeight:'800', color: tab === 'followers' ? C.bg : C.muted }}>
              Obserwują {followers.length > 0 ? `· ${followers.length}` : ''}
            </Text>
          </TouchableOpacity>
        </View>
        {tab === 'following' && (
          <TouchableOpacity
            onPress={() => { const n = !addingOpen; setAddingOpen(n); setQuery(''); setSearchMsg(''); if (n) loadUsers(); }}
            style={{ backgroundColor:C.surface2, borderWidth:1, borderColor:C.border,
              borderRadius:100, paddingVertical:4, paddingHorizontal:12 }}>
            <Text style={{ fontSize:11, fontWeight:'800', color:C.bone }}>
              {addingOpen ? 'Anuluj' : '+ Dodaj'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Panel wyszukiwania */}
      {tab === 'following' && addingOpen && (
        <View style={{ marginBottom:12, gap:8 }}>
          <TextInput value={query} onChangeText={setQuery}
            style={{ backgroundColor:C.surface2, borderWidth:1, borderColor:C.border,
              borderRadius:10, padding:10, fontSize:13, color:C.text }}
            placeholder="Szukaj po nazwie lub emailu…" placeholderTextColor={C.muted}
            autoCapitalize="none" autoCorrect={false}/>
          {searching && <ActivityIndicator size="small" color={C.muted} style={{ alignSelf:'center' }}/>}
          {!!searchMsg && <Text style={{ fontSize:11, color:C.muted }}>{searchMsg}</Text>}
          {results.filter(r => r.id !== myUserId).map(r => {
            const isAlready = !!following.find(f => f.id === r.id);
            const displayName = r.username || r.email?.split('@')[0] || '?';
            return (
              <TouchableOpacity key={r.id} onPress={() => !isAlready && follow(r)}
                style={{ flexDirection:'row', alignItems:'center', gap:10,
                  backgroundColor:C.surface2, borderWidth:1,
                  borderColor: isAlready ? C.border : C.green + '55',
                  borderRadius:10, padding:10 }}>
                <View style={{ width:32, height:32, borderRadius:16,
                  backgroundColor:C.surface, alignItems:'center', justifyContent:'center' }}>
                  <Text style={{ fontSize:13, fontWeight:'800', color:C.text }}>
                    {displayName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex:1, flexDirection:'row', alignItems:'center', gap:6 }}>
                  <Text style={{ fontSize:13, fontWeight:'700', color:C.text }}>{displayName}</Text>
                  <FlagImg code={r.nationality} size={13} />
                </View>
                <Text style={{ fontSize:12, fontWeight:'800', color: isAlready ? C.muted : C.green }}>
                  {isAlready ? '✓' : '+ Obserwuj'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Lista obserwowanych */}
      {tab === 'following' && (
        following.length === 0 && !addingOpen ? (
          <View style={{ alignItems:'center', paddingVertical:16 }}>
            <Text style={{ fontSize:13, color:C.muted }}>Nie obserwujesz nikogo</Text>
          </View>
        ) : (
          following.map(f => (
            <UserRow key={f.id} id={f.id} name={f.name} nationality={f.nationality}
              onAction={() => unfollow(f.id)} actionLabel="Przestań" actionColor={C.muted}/>
          ))
        )
      )}

      {/* Lista obserwujących */}
      {tab === 'followers' && (
        follLoading ? (
          <ActivityIndicator size="small" color={C.muted} style={{ marginVertical:16 }}/>
        ) : followers.length === 0 ? (
          <View style={{ alignItems:'center', paddingVertical:16 }}>
            <Text style={{ fontSize:13, color:C.muted }}>Nikt Cię jeszcze nie obserwuje</Text>
          </View>
        ) : (
          followers.map(f => (
            <UserRow key={f.id} id={f.id}
              name={f.username || 'Użytkownik'}
              nationality={f.nationality}/>
          ))
        )
      )}
    </View>
  );
}

// ─ PROFILE SCREEN ───────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const { colors: C, isDark, toggle } = useTheme();
  const { profile, lessonProgress, loading, saveUsername, saveAvatar, saveFollowing, saveNationality } = useProfile();

  const [editing,        setEditing]        = useState(false);
  const [nameInput,      setNameInput]      = useState('');
  const [showSettings,   setShowSettings]   = useState(false);
  const [nameSaving,     setNameSaving]     = useState(false);
  const [avatarSaving,   setAvatarSaving]   = useState(false);
  const [avatarTs,       setAvatarTs]       = useState(Date.now());
  const [following,      setFollowing]      = useState([]);
  const [showNatPicker,  setShowNatPicker]  = useState(false);

  useEffect(() => { if (profile?.username) setNameInput(profile.username); }, [profile?.username]);
  useEffect(() => { if (profile?.following?.length) setFollowing(profile.following); }, [profile?.following]);

  const xp       = profile?.xp     ?? 0;
  const streak   = profile?.streak ?? 0;
  const dispName = profile?.username || 'Student';
  const league   = currentLeague(xp);
  const next     = nextLeague(xp);
  const natCode  = profile?.nationality ?? null;

  async function handleSaveName() {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setNameSaving(true);
    await saveUsername(trimmed);
    setNameSaving(false);
    setEditing(false);
  }

  async function handleSignOut() { clearProfileCache(); await supabase.auth.signOut(); }

  async function handlePickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== 'granted') {
      Alert.alert('Brak dostępu do zdjęć', 'Otwórz Ustawienia → Aplikacje → Spina i zezwól na zdjęcia.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,       // pobieramy base64 bezpośrednio — nie trzeba czytać pliku z dysku
    });
    if (result.canceled || !result.assets?.length) return;

    setAvatarSaving(true);
    const asset    = result.assets[0];
    const mime     = asset.mimeType || 'image/jpeg';
    const ext      = mime.includes('png') ? 'png' : 'jpg';
    const fileName = `avatar_${profile?.id ?? 'user'}.${ext}`;

    try {
      if (!asset.base64) throw new Error('Nie udało się odczytać zdjęcia (brak base64)');

      // Dekoduj base64 → Uint8Array → ArrayBuffer
      const raw    = atob(asset.base64);
      const bytes  = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);

      // Upload przez Supabase SDK — używa tokenu zalogowanego użytkownika
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, bytes.buffer, { contentType: mime, upsert: true });
      if (uploadError) throw new Error(uploadError.message);

      const publicUrl = SUPABASE_URL + '/storage/v1/object/public/avatars/' + fileName;
      await saveAvatar(publicUrl);
      setAvatarTs(Date.now()); // wymuś przeładowanie obrazka
    } catch (e) {
      Alert.alert('Błąd uploadu', e?.message ?? String(e));
    }
    setAvatarSaving(false);
  }

  if (loading) {
    return (
      <View style={{ flex:1, backgroundColor:C.bg, justifyContent:'center', alignItems:'center' }}>
        <ActivityIndicator color={C.red}/>
      </View>
    );
  }

  if (showSettings) {
    return <SettingsScreen onBack={() => setShowSettings(false)} onSignOut={handleSignOut}
      isDark={isDark} onToggleDark={toggle} C={C}/>;
  }

  const card = { backgroundColor:C.surface, borderWidth:1, borderColor:C.border, borderRadius:20, padding:16 };

  return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <View style={{ flexDirection:'row', alignItems:'center', justifyContent:'space-between',
        paddingTop:52, paddingHorizontal:20, paddingBottom:14 }}>
        <Text style={{ fontSize:20, fontWeight:'900', color:C.text }}>Profil</Text>
        <TouchableOpacity onPress={() => setShowSettings(true)}
          style={{ width:36, height:36, backgroundColor:C.surface2, borderWidth:1,
            borderColor:C.border, borderRadius:10, alignItems:'center', justifyContent:'center' }}>
          <Text style={{ color:C.text, fontSize:18 }}>⚙</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:90, gap:12 }}>

        {/* Avatar card */}
        <View style={card}>
          <View style={{ flexDirection:'row', alignItems:'center', gap:16,
            marginBottom:editing ? 16 : 0 }}>

            {/* Avatar + photo button */}
            <TouchableOpacity onPress={handlePickPhoto} disabled={avatarSaving}
              style={{ opacity: avatarSaving ? 0.6 : 1 }}>
              {profile?.avatar_url && !avatarSaving ? (
                <Image source={{ uri: profile.avatar_url + '?t=' + avatarTs }}
                  style={{ width:64, height:64, borderRadius:32 }} />
              ) : (
                <View style={{ width:64, height:64, borderRadius:32,
                  backgroundColor:'#7b4f9e', alignItems:'center', justifyContent:'center' }}>
                  {avatarSaving
                    ? <ActivityIndicator color="#fff" size="small"/>
                    : <Text style={{ fontSize:28, fontWeight:'800', color:'#fff' }}>
                        {dispName.charAt(0).toUpperCase()}
                      </Text>}
                </View>
              )}
              <View style={{ position:'absolute', bottom:0, right:0, width:20, height:20,
                borderRadius:10, backgroundColor:C.surface2, borderWidth:1.5,
                borderColor:C.border, alignItems:'center', justifyContent:'center' }}>
                <Svg width={11} height={11} viewBox="0 0 11 11">
                  <Line x1={5.5} y1={1} x2={5.5} y2={10} stroke={C.muted} strokeWidth={1.8} strokeLinecap="round"/>
                  <Line x1={1} y1={5.5} x2={10} y2={5.5} stroke={C.muted} strokeWidth={1.8} strokeLinecap="round"/>
                </Svg>
              </View>
            </TouchableOpacity>

            <View style={{ flex:1 }}>
              {/* Name + flag */}
              <View style={{ flexDirection:'row', alignItems:'center', gap:6, marginBottom:2 }}>
                <Text style={{ fontSize:17, fontWeight:'900', color:C.text }}>{dispName}</Text>
                <FlagImg code={natCode} size={16} />
              </View>
              <Text style={{ fontSize:11, color:C.muted, marginBottom:8 }}>
                {memberSince(profile?.authCreatedAt) ?? 'Członek'}
              </Text>
              <View style={{ flexDirection:'row', gap:6, alignItems:'center', flexWrap:'wrap' }}>
                <View style={{ backgroundColor:league.color+'22', borderRadius:100,
                  paddingVertical:3, paddingHorizontal:10, borderWidth:1, borderColor:league.color }}>
                  <Text style={{ fontSize:11, fontWeight:'700', color:league.color }}>{league.name}</Text>
                </View>
                {streak > 0 && (
                  <View style={{ flexDirection:'row', alignItems:'center', gap:4,
                    backgroundColor:'#cc220022', borderRadius:100,
                    paddingVertical:3, paddingHorizontal:10, borderWidth:1, borderColor:'#cc2200' }}>
                    <Svg width={8} height={11} viewBox="0 0 9 13">
                      <Path d="M5.5 0L2 6H5L2.5 13L9 5H5.5L7 0Z" fill="#cc2200"/>
                    </Svg>
                    <Text style={{ fontSize:11, fontWeight:'700', color:'#cc2200' }}>{streak}</Text>
                  </View>
                )}
                {/* Nationality badge */}
                <TouchableOpacity onPress={() => setShowNatPicker(true)}
                  style={{ flexDirection:'row', alignItems:'center', gap:5,
                    backgroundColor:C.surface2, borderRadius:100,
                    paddingVertical:3, paddingHorizontal:10, borderWidth:1, borderColor:C.border }}>
                  {natCode
                    ? <><FlagImg code={natCode} size={13} />
                        <Text style={{ fontSize:11, fontWeight:'700', color:C.muted }}>
                          {COUNTRIES.find(c => c.code === natCode)?.name ?? natCode}
                        </Text></>
                    : <Text style={{ fontSize:11, fontWeight:'700', color:C.muted }}>+ Kraj</Text>}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity onPress={() => setEditing(e => !e)}
              style={{ borderWidth:1, borderColor:editing ? C.green : C.border,
                borderRadius:10, paddingVertical:6, paddingHorizontal:10 }}>
              <Text style={{ fontSize:12, fontWeight:'700', color:editing ? C.green : C.muted }}>
                {editing ? 'Gotowe' : 'Edytuj'}
              </Text>
            </TouchableOpacity>
          </View>

          {editing && (
            <View>
              <Text style={{ fontSize:11, fontWeight:'700', color:C.muted,
                textTransform:'uppercase', letterSpacing:0.8, marginBottom:6 }}>
                Nazwa wyświetlana
              </Text>
              <View style={{ flexDirection:'row', gap:8 }}>
                <TextInput value={nameInput} onChangeText={setNameInput}
                  style={{ flex:1, backgroundColor:C.surface2, borderWidth:1, borderColor:C.border,
                    borderRadius:10, paddingVertical:10, paddingHorizontal:12, fontSize:14, color:C.text }}
                  placeholderTextColor={C.muted} placeholder="Wpisz nazwę…"/>
                <TouchableOpacity onPress={handleSaveName}
                  style={[{ backgroundColor:C.green, borderRadius:10, paddingVertical:10,
                    paddingHorizontal:14, alignItems:'center', justifyContent:'center' },
                    (!nameInput.trim() || nameSaving) && { opacity:0.4 }]}
                  disabled={!nameInput.trim() || nameSaving}>
                  {nameSaving ? <ActivityIndicator color="#fff" size="small"/> :
                    <Text style={{ fontSize:13, fontWeight:'800', color:'#fff' }}>Zapisz</Text>}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Stat cards */}
        <View style={{ flexDirection:'row', gap:8 }}>
          <View style={{ flex:1, backgroundColor:C.red, borderRadius:16, padding:12 }}>
            <Text style={{ fontSize:9, color:'#ffccbb', fontWeight:'700', textTransform:'uppercase', letterSpacing:0.8, marginBottom:2 }}>Łączne XP</Text>
            <View style={{ flexDirection:'row', alignItems:'center', gap:4 }}>
              <Svg width="14" height="14" viewBox="0 0 22 22" fill="none">
                <Polygon points="11,2 14,8 21,9 16,14 17,21 11,18 5,21 6,14 1,9 8,8" fill="#fff"/>
              </Svg>
              <Text style={{ fontSize:22, fontWeight:'900', color:'#fff' }}>{xp}</Text>
            </View>
            <Text style={{ fontSize:10, color:'#ffccbb', fontWeight:'600' }}>doświadczenie</Text>
          </View>
          <View style={{ flex:1, backgroundColor:'#ffcc00', borderRadius:16, padding:12 }}>
            <Text style={{ fontSize:9, color:'#5a4000', fontWeight:'700', textTransform:'uppercase', letterSpacing:0.8, marginBottom:2 }}>Streak</Text>
            <Text style={{ fontSize:22, fontWeight:'900', color:'#1a1000', lineHeight:26 }}>{streak}</Text>
            <Text style={{ fontSize:10, color:'#5a4000', fontWeight:'600' }}>dni z rzędu</Text>
          </View>
          <View style={{ flex:1, backgroundColor:league.color, borderRadius:16, padding:12 }}>
            <Text style={{ fontSize:9, color:'rgba(255,255,255,0.7)', fontWeight:'700', textTransform:'uppercase', letterSpacing:0.8, marginBottom:2 }}>Liga</Text>
            <View style={{ flexDirection:'row', alignItems:'center', gap:5 }}>
              <LeagueIcon color="#fff" size={16}/>
              <Text style={{ fontSize:16, fontWeight:'900', color:'#fff' }}>{league.name}</Text>
            </View>
            {next && <Text style={{ fontSize:10, color:'rgba(255,255,255,0.75)', fontWeight:'600' }}>{next.minXp - xp} XP do {next.name}</Text>}
          </View>
        </View>

        {/* Activity chart */}
        <ActivityChart lessonProgress={lessonProgress} streak={streak} C={C}/>

        {/* Social */}
        <SocialSection C={C} following={following} setFollowing={setFollowing} onSave={saveFollowing} myUserId={profile?.id}/>

        {/* Credits */}
        <View style={{ alignItems:'center', paddingVertical:12 }}>
          <Text style={{ fontSize:10, color:C.muted, textAlign:'center', lineHeight:16 }}>
            Ilustracje anatomiczne pochodzą z{'\n'}
            <Text style={{ fontWeight:'700' }}>Flaticon.com</Text>
            {' '}— darmowa biblioteka ikon i ilustracji.
          </Text>
        </View>

      </ScrollView>

      <NationalityPicker
        visible={showNatPicker}
        current={profile?.nationality}
        onSelect={async (code) => { setShowNatPicker(false); if (code !== profile?.nationality) await saveNationality(code); }}
        onClose={() => setShowNatPicker(false)}
        C={C}
      />

      <BottomNav active="Profile" navigation={navigation}/>
    </View>
  );
}
