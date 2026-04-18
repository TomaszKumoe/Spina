import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Svg, Path, Polygon, Rect, Circle } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';

export default function BottomNav({ active, navigation }) {
  const { colors: C } = useTheme();

  const TABS = [
    {
      name: 'Home',
      label: 'Główna',
      icon: (isActive) => (
        <Svg width={22} height={22} viewBox="0 0 26 26" fill="none">
          <Path d="M3 11L13 3L23 11V22H17V16H9V22H3V11Z"
            fill={isActive ? C.text : C.border} />
        </Svg>
      ),
    },
    {
      name: 'Practice',
      label: 'Spina',
      icon: (isActive) => (
        <Svg width={22} height={22} viewBox="0 0 26 26" fill="none">
          <Polygon points="13,2 16,10 24,10 18,15 20,23 13,18 6,23 8,15 2,10 10,10"
            fill={isActive ? C.text : C.border} />
        </Svg>
      ),
    },
    {
      name: 'Ranks',
      label: 'Rangi',
      icon: (isActive) => (
        <Svg width={22} height={22} viewBox="0 0 26 26" fill="none">
          <Rect x={3}  y={14} width={6} height={10} rx={2} fill={isActive ? C.text : C.border} />
          <Rect x={10} y={9}  width={6} height={15} rx={2} fill={isActive ? C.text : C.border} />
          <Rect x={17} y={4}  width={6} height={20} rx={2} fill={isActive ? C.text : C.border} />
        </Svg>
      ),
    },
    {
      name: 'Profile',
      label: 'Profil',
      icon: (isActive) => (
        <Svg width={22} height={22} viewBox="0 0 26 26" fill="none">
          <Circle cx={13} cy={9} r={5} fill={isActive ? C.text : C.border} />
          <Path d="M4 23C4 18 8 15 13 15C18 15 22 18 22 23"
            stroke={isActive ? C.text : C.border} strokeWidth={2.5} strokeLinecap="round" />
        </Svg>
      ),
    },
  ];

  return (
    <View style={{
      flexDirection: 'row',
      backgroundColor: C.bg,
      borderTopWidth: 1,
      borderTopColor: C.border,
      paddingTop: 10,
      paddingBottom: 26,
    }}>
      {TABS.map((tab) => {
        const isActive = active === tab.name;
        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.item}
            onPress={() => navigation.navigate(tab.name)}
          >
            {tab.icon(isActive)}
            <Text style={{ fontSize: 9, fontWeight: '700',
              color: isActive ? C.text : C.muted }}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flex: 1, alignItems: 'center', gap: 3 },
});
