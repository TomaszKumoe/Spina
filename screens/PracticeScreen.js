import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../theme/ThemeContext';
import { useProfile } from '../lib/useProfile';

function StatisticsScreen({ onBack, profile, C }) {
  return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <View style={{ paddingTop:52, paddingHorizontal:20, paddingBottom:14,
        flexDirection:'row', alignItems:'center', gap:12 }}>
        <TouchableOpacity onPress={onBack}
          style={{ width:36, height:36, backgroundColor:C.surface2, borderWidth:1,
            borderColor:C.border, borderRadius:10, alignItems:'center', justifyContent:'center' }}>
          <Text style={{ fontSize:16, color:C.text }}>←</Text>
        </TouchableOpacity>
        <Text style={{ fontSize:19, fontWeight:'900', color:C.text }}>Statystyki</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:90, gap:16 }}>
        <View style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
          borderRadius:20, padding:16 }}>
          <Text style={{ fontSize:13, fontWeight:'800', color:C.text, marginBottom:12 }}>Streak</Text>
          <View style={{ flexDirection:'row', gap:12 }}>
            {[
              { label:'Obecny',     value:profile?.streak        ?? 0, color:C.amber },
              { label:'Najdłuższy', value:profile?.longestStreak ?? 0, color:C.gold  },
            ].map(s => (
              <View key={s.label} style={{ flex:1, backgroundColor:C.surface2, borderWidth:1,
                borderColor:C.border, borderRadius:12, padding:10, alignItems:'center' }}>
                <Text style={{ fontSize:22, fontWeight:'900', lineHeight:26, color:s.color }}>
                  {s.value}
                </Text>
                <Text style={{ fontSize:9, color:C.muted, fontWeight:'700',
                  textTransform:'uppercase', marginTop:3, letterSpacing:0.5 }}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        </View>
        <View style={{ backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
          borderRadius:20, padding:16 }}>
          <Text style={{ fontSize:13, fontWeight:'800', color:C.text, marginBottom:12 }}>
            XP — ogółem
          </Text>
          <View style={{ flexDirection:'row', alignItems:'baseline', gap:6 }}>
            <Text style={{ fontSize:38, fontWeight:'900', color:C.gold, lineHeight:44 }}>
              {profile?.xp ?? 0}
            </Text>
            <Text style={{ fontSize:13, color:C.muted, fontWeight:'600' }}>punktów</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─ Manifesto blocks ──────────────────────────────────────
const BLOCKS = [
  {
    type: 'hero',
    label: 'MISJA',
    title: 'Twoje ciało zasługuje na uwagę',
    body: 'Większość ludzi wie więcej o swoim samochodzie niż o własnym układzie pokarmowym. Zna zasady piłki nożnej lepiej niż zasady działania swojego serca. Spina istnieje, żeby to zmienić.',
  },
  {
    type: 'quote',
    body: '„Rozumienie swojej biologii\nto forma szacunku do siebie."',
  },
  {
    type: 'block',
    label: 'JAK TO DZIAŁA',
    title: 'Nauka jak język obcy',
    body: 'Anatomię, genetykę i nauki medyczne da się przyswoić tak jak język — codzienne lekcje, małe porcje wiedzy, system nagród. Nasz mózg uczy się przez powtarzanie i kontekst, nie przez wkuwanie z podręcznika.',
  },
  {
    type: 'block',
    label: 'DLACZEGO TO WAŻNE',
    title: 'Wiedza, która zmienia decyzje',
    body: 'Gdy wiesz, jak działa Twój układ pokarmowy — lepiej rozumiesz co jesz. Gdy znasz podstawy genetyki — rozumiesz wyniki badań. Gdy wiesz, jak stres wpływa na Twoje ciało — możesz nim zarządzać. To nie jest wiedza dla lekarzy. To wiedza dla każdego.',
  },
  {
    type: 'block',
    label: 'NAWYK',
    title: 'Kilka minut dziennie wystarczy',
    body: 'Streak, XP, ligi — nie po to, żeby uzależniać, ale żeby budować nawyk. Badania pokazują, że regularne, krótkie sesje uczenia dają trwalsze efekty niż jednorazowe, intensywne powtórki. Spina projektuje naukę tak, żeby pasowała do Twojego życia.',
  },
  {
    type: 'stat',
    items: [
      { value: '8',    unit: 'lekcji',    desc: 'w pierwszym rozdziale' },
      { value: '∞',    unit: 'powtórek',  desc: 'bo wiedza nie ma terminu ważności' },
      { value: '100%', unit: 'po polsku', desc: 'zaprojektowane od podstaw' },
    ],
  },
];

export default function PracticeScreen({ navigation }) {
  const { colors: C } = useTheme();
  const [showStats, setShowStats] = useState(false);
  const { profile } = useProfile();

  if (showStats) {
    return <StatisticsScreen onBack={() => setShowStats(false)} profile={profile} C={C}/>;
  }

  return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <View style={{ paddingTop:52, paddingHorizontal:20, paddingBottom:8,
        flexDirection:'row', alignItems:'center', justifyContent:'space-between' }}>
        <Text style={{ fontSize:19, fontWeight:'900', color:C.text }}>O Spinie</Text>
        <TouchableOpacity onPress={() => setShowStats(true)}
          style={{ backgroundColor:C.surface2, borderWidth:1, borderColor:C.border,
            borderRadius:20, paddingVertical:6, paddingHorizontal:14 }}>
          <Text style={{ fontSize:12, fontWeight:'700', color:C.muted }}>Statystyki ›</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:90, gap:12 }}>
        {BLOCKS.map((b, i) => {
          if (b.type === 'hero') return (
            <View key={i} style={{ backgroundColor:C.red, borderRadius:20, padding:20, gap:8 }}>
              <Text style={{ fontSize:9, fontWeight:'800', textTransform:'uppercase',
                letterSpacing:1.5, color:'rgba(255,255,255,0.6)' }}>{b.label}</Text>
              <Text style={{ fontSize:22, fontWeight:'900', color:'#fff', lineHeight:30 }}>
                {b.title}
              </Text>
              <Text style={{ fontSize:14, color:'rgba(255,255,255,0.82)', lineHeight:22 }}>
                {b.body}
              </Text>
            </View>
          );

          if (b.type === 'quote') return (
            <View key={i} style={{ backgroundColor:C.surface, borderWidth:1,
              borderColor:C.border, borderRadius:20, padding:20,
              borderLeftWidth:4, borderLeftColor:C.red }}>
              <Text style={{ fontSize:16, fontWeight:'800', color:C.text,
                lineHeight:26, fontStyle:'italic' }}>
                {b.body}
              </Text>
            </View>
          );

          if (b.type === 'block') return (
            <View key={i} style={{ backgroundColor:C.surface, borderWidth:1,
              borderColor:C.border, borderRadius:20, padding:18, gap:8 }}>
              <Text style={{ fontSize:9, fontWeight:'800', textTransform:'uppercase',
                letterSpacing:1.5, color:C.red }}>{b.label}</Text>
              <Text style={{ fontSize:16, fontWeight:'900', color:C.text }}>
                {b.title}
              </Text>
              <Text style={{ fontSize:13, color:C.muted, lineHeight:21 }}>
                {b.body}
              </Text>
            </View>
          );

          if (b.type === 'stat') return (
            <View key={i} style={{ flexDirection:'row', gap:8 }}>
              {b.items.map((s, j) => (
                <View key={j} style={{ flex:1, backgroundColor:C.surface, borderWidth:1,
                  borderColor:C.border, borderRadius:16, padding:14, alignItems:'center', gap:2 }}>
                  <Text style={{ fontSize:22, fontWeight:'900', color:C.red }}>{s.value}</Text>
                  <Text style={{ fontSize:10, fontWeight:'800', color:C.text }}>{s.unit}</Text>
                  <Text style={{ fontSize:9, color:C.muted, textAlign:'center', lineHeight:14 }}>
                    {s.desc}
                  </Text>
                </View>
              ))}
            </View>
          );

          return null;
        })}
      </ScrollView>

      <BottomNav active="Practice" navigation={navigation}/>
    </View>
  );
}
