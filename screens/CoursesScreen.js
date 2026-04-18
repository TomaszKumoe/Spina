import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import Svg, { Rect, Circle, Path, Line, Ellipse } from 'react-native-svg';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../theme/ThemeContext';
import { useProfile } from '../lib/useProfile';

// Ikona kursu anatomii — sylwetka ciała z zaznaczonym układem pokarmowym
function AnatomyIcon({ color }) {
  return (
    <Svg width={28} height={28} viewBox="0 0 28 28" fill="none">
      {/* głowa */}
      <Circle cx={14} cy={5.5} r={3.5} stroke={color} strokeWidth={1.6}/>
      {/* tułów */}
      <Path d="M9 10 H19 L18 22 H10 Z" stroke={color} strokeWidth={1.6} strokeLinejoin="round"/>
      {/* ręce */}
      <Line x1={9}  y1={11} x2={5}  y2={17} stroke={color} strokeWidth={1.6} strokeLinecap="round"/>
      <Line x1={19} y1={11} x2={23} y2={17} stroke={color} strokeWidth={1.6} strokeLinecap="round"/>
      {/* nogi */}
      <Line x1={11} y1={22} x2={10} y2={27} stroke={color} strokeWidth={1.6} strokeLinecap="round"/>
      <Line x1={17} y1={22} x2={18} y2={27} stroke={color} strokeWidth={1.6} strokeLinecap="round"/>
    </Svg>
  );
}

// Ikona zamka SVG — zamiast emoji 🔒
function LockIcon({ color, size = 18 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={11} width={16} height={12} rx={3} stroke={color} strokeWidth={2}/>
      <Path d="M8 11V8a4 4 0 1 1 8 0v3" stroke={color} strokeWidth={2} strokeLinecap="round"/>
    </Svg>
  );
}

export default function CoursesScreen({ navigation }) {
  const { colors: C } = useTheme();
  const { lessonProgress } = useProfile();
  const completedKeys  = lessonProgress.map(p => p.lesson_id);
  const TOTAL_LESSONS  = 16; // 8 units × 2 parts
  const doneLessons    = completedKeys.length;
  const pct            = Math.round((doneLessons / TOTAL_LESSONS) * 100);

  return (
    <View style={{ flex:1, backgroundColor:C.bg }}>
      <View style={{ paddingTop:52, paddingHorizontal:16, paddingBottom:14,
        flexDirection:'row', alignItems:'center', gap:12 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}
          style={{ width:36, height:36, backgroundColor:C.surface2, borderWidth:1,
            borderColor:C.border, borderRadius:10, alignItems:'center', justifyContent:'center' }}>
          <Text style={{ fontSize:16, color:C.text }}>←</Text>
        </TouchableOpacity>
        <Text style={{ fontSize:19, fontWeight:'900', color:C.text }}>Kursy</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding:16, paddingBottom:90, gap:12 }}>
        <Text style={{ fontSize:10, fontWeight:'800', color:C.muted,
          textTransform:'uppercase', letterSpacing:2, marginTop:4 }}>
          Aktywny kurs
        </Text>

        {/* Active course card */}
        <View style={{ borderRadius:20, padding:18, backgroundColor:C.surface,
          borderWidth:1.5, borderColor:C.green + '66' }}>
          <View style={{ flexDirection:'row', alignItems:'flex-start', gap:14 }}>
            <View style={{ width:46, height:46, borderRadius:13, alignItems:'center',
              justifyContent:'center', backgroundColor:'#223022', borderWidth:1,
              borderColor:'#3a5a3a', marginTop:2 }}>
              <AnatomyIcon color="#50e080"/>
            </View>
            <View style={{ flex:1 }}>
              <Text style={{ fontSize:15, fontWeight:'800', color:C.text, marginBottom:2 }}>
                Anatomia · R1
              </Text>
              <Text style={{ fontSize:12, color:C.muted, marginBottom:6 }}>
                Układ pokarmowy
              </Text>
              <View style={{ flexDirection:'row', alignItems:'center',
                justifyContent:'space-between', marginBottom:6 }}>
                <Text style={{ fontSize:9, fontWeight:'800', textTransform:'uppercase',
                  letterSpacing:1, color:C.green }}>TWOJE CIAŁO</Text>
                <Text style={{ fontSize:11, fontWeight:'700', color:C.green }}>
                  {pct}%
                </Text>
              </View>
              {/* Progress bar */}
              <View style={{ height:4, backgroundColor:C.border, borderRadius:100, overflow:'hidden' }}>
                <View style={{ height:'100%', backgroundColor:C.green,
                  borderRadius:100, width:`${pct}%` }}/>
              </View>
              <Text style={{ fontSize:10, color:C.muted, marginTop:6 }}>
                {doneLessons} z {TOTAL_LESSONS} lekcji ukończone
              </Text>
            </View>
          </View>
        </View>

        {/* Upcoming courses — locked */}
        <Text style={{ fontSize:10, fontWeight:'800', color:C.muted,
          textTransform:'uppercase', letterSpacing:2, marginTop:8 }}>
          Wkrótce
        </Text>
        {[
          { name:'Anatomia · R2',  desc:'Układ krwionośny' },
          { name:'Dietetyka',      desc:'Żywienie i planowanie diety' },
          { name:'Neuroanatomia',  desc:'Szlaki mózgowe' },
          { name:'Biologia komórki', desc:'Życie na poziomie komórkowym' },
          { name:'Fizjologia',     desc:'Układy w działaniu' },
          { name:'Genetyka',       desc:'DNA, dziedziczenie i zmienność' },
        ].map((c, i) => (
          <View key={i} style={{ borderRadius:16, padding:14,
            backgroundColor:C.surface, borderWidth:1, borderColor:C.border,
            opacity:0.5 }}>
            <View style={{ flexDirection:'row', alignItems:'center', gap:12 }}>
              <View style={{ width:40, height:40, borderRadius:10, backgroundColor:C.surface2,
                borderWidth:1, borderColor:C.border, alignItems:'center', justifyContent:'center' }}>
                <LockIcon color={C.border} size={18}/>
              </View>
              <View style={{ flex:1 }}>
                <Text style={{ fontSize:14, fontWeight:'800', color:C.text }}>{c.name}</Text>
                <Text style={{ fontSize:11, color:C.muted }}>{c.desc}</Text>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      <BottomNav active="Home" navigation={navigation}/>
    </View>
  );
}
