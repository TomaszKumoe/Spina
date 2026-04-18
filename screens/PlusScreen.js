import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import BottomNav from '../components/BottomNav';
import { C } from '../theme/colors';

const FEATURES = [
  { name: 'All 10 Departments',   desc: 'Pharmacology, Clinical Medicine, Toxicology and more', tag: '+7 new' },
  { name: 'Advanced Statistics',  desc: 'Concept heatmaps, performance trends, weak area reports' },
  { name: 'Unlimited Practice',   desc: 'No daily limits on quick training modes' },
  { name: 'Offline Mode',         desc: 'Download lessons and practice without internet' },
  { name: 'Ad-free Experience',   desc: 'Pure learning, no interruptions' },
];

function CheckIcon() {
  return (
    <Svg width={12} height={10} viewBox="0 0 12 10" fill="none">
      <Path d="M1 5L4.5 8.5L11 1.5" stroke="#2D6A4F" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export default function PlusScreen({ navigation }) {
  const [yearly, setYearly] = useState(true);

  return (
    <View style={{ flex: 1, backgroundColor: '#120a0d' }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 90, gap: 12 }}>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.plusBadge}>
            <Text style={styles.plusBadgeText}>★ Spina Plus</Text>
          </View>
          <Text style={styles.heroTitle}>Learn deeper.{'\n'}<Text style={{ color: '#c8a040' }}>Go further.</Text></Text>
          <Text style={styles.heroSub}>Unlock all departments, advanced statistics, and unlimited practice modes.</Text>

          {/* Toggle */}
          <View style={styles.toggleRow}>
            <TouchableOpacity style={[styles.toggleBtn, !yearly && styles.toggleActive]} onPress={() => setYearly(false)}>
              <Text style={[styles.toggleText, !yearly && styles.toggleTextActive]}>Monthly</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.toggleBtn, yearly && styles.toggleActive]} onPress={() => setYearly(true)}>
              <Text style={[styles.toggleText, yearly && styles.toggleTextActive]}>Yearly · Best value</Text>
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
            <Text style={styles.priceMain}>{yearly ? '$7.49' : '$9.99'}</Text>
            <Text style={styles.pricePer}>/ month</Text>
          </View>
          {yearly && <View style={styles.priceSave}><Text style={styles.priceSaveText}>Save 25% vs monthly</Text></View>}

          <TouchableOpacity style={styles.ctaBtn}>
            <Text style={styles.ctaBtnText}>Start 7-day Free Trial</Text>
          </TouchableOpacity>
          <Text style={styles.ctaNote}>Cancel anytime · No commitment</Text>
        </View>

        {/* Features */}
        {FEATURES.map((f, i) => (
          <View key={i} style={styles.featureCard}>
            <View style={styles.featureCheck}><CheckIcon /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureName}>{f.name}</Text>
              <Text style={styles.featureDesc}>{f.desc}</Text>
            </View>
            {f.tag && <View style={styles.featureTag}><Text style={styles.featureTagText}>{f.tag}</Text></View>}
          </View>
        ))}

        {/* Testimonial */}
        <View style={styles.testimonial}>
          <Text style={styles.testimonialText}>"I passed my anatomy exam after 3 weeks of Spina. The way it builds on each concept is unlike any app I've used before."</Text>
          <Text style={styles.testimonialAuthor}>— Medical student, Warsaw</Text>
        </View>

      </ScrollView>
      <BottomNav active="Plus" navigation={navigation} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero:             { backgroundColor: '#1e0c06', borderWidth: 1, borderColor: '#5a1828', borderRadius: 24, padding: 22 },
  plusBadge:        { backgroundColor: '#c8a040', borderRadius: 100, paddingVertical: 4, paddingHorizontal: 12, alignSelf: 'flex-start', marginBottom: 14 },
  plusBadgeText:    { fontSize: 11, fontWeight: '800', color: '#120a0d', letterSpacing: 1, textTransform: 'uppercase' },
  heroTitle:        { fontSize: 26, fontWeight: '900', color: '#F5F0E8', lineHeight: 32, marginBottom: 10 },
  heroSub:          { fontSize: 13, color: '#7a6070', lineHeight: 22, marginBottom: 22 },
  toggleRow:        { flexDirection: 'row', backgroundColor: '#0e080b', borderWidth: 1, borderColor: '#3a2030', borderRadius: 12, padding: 4, gap: 4, marginBottom: 16 },
  toggleBtn:        { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  toggleActive:     { backgroundColor: '#4A0E1B', borderWidth: 1, borderColor: '#7a2035' },
  toggleText:       { fontSize: 13, fontWeight: '700', color: '#7a6070' },
  toggleTextActive: { color: '#E8D5B5' },
  priceMain:        { fontSize: 38, fontWeight: '900', color: '#F5F0E8', lineHeight: 44 },
  pricePer:         { fontSize: 14, color: '#7a6070', fontWeight: '600' },
  priceSave:        { backgroundColor: '#0a2018', borderWidth: 1, borderColor: '#1a5038', borderRadius: 8, paddingVertical: 3, paddingHorizontal: 9, alignSelf: 'flex-start', marginBottom: 18 },
  priceSaveText:    { fontSize: 11, fontWeight: '700', color: '#3a8a64' },
  ctaBtn:           { backgroundColor: '#C0392B', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginBottom: 8 },
  ctaBtnText:       { fontSize: 15, fontWeight: '800', color: '#fff' },
  ctaNote:          { fontSize: 11, color: '#7a6070', textAlign: 'center' },
  featureCard:      { backgroundColor: '#0a2018', borderWidth: 1.5, borderColor: '#1a5038', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  featureCheck:     { width: 28, height: 28, borderRadius: 14, backgroundColor: '#0d2a1e', borderWidth: 1.5, borderColor: '#2D6A4F', alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  featureName:      { fontSize: 14, fontWeight: '800', color: '#F5F0E8', marginBottom: 3 },
  featureDesc:      { fontSize: 11, color: '#4a9070', lineHeight: 18 },
  featureTag:       { backgroundColor: '#0d2a1e', borderWidth: 1, borderColor: '#2D6A4F', borderRadius: 8, paddingVertical: 3, paddingHorizontal: 9, alignSelf: 'center' },
  featureTagText:   { fontSize: 10, fontWeight: '700', color: '#3a8a64' },
  testimonial:      { backgroundColor: '#1e1118', borderWidth: 1, borderColor: '#3a2030', borderLeftWidth: 3, borderLeftColor: '#C0392B', borderRadius: 16, padding: 16 },
  testimonialText:  { fontSize: 13, color: '#E8D5B5', lineHeight: 24, fontStyle: 'italic', marginBottom: 10, opacity: 0.85 },
  testimonialAuthor:{ fontSize: 11, fontWeight: '700', color: '#7a6070', textTransform: 'uppercase', letterSpacing: 0.5 },
});
