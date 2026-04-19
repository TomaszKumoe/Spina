import React, { useRef, useEffect } from 'react';
import { View, Animated, Easing, Dimensions } from 'react-native';

const { width: W, height: H } = Dimensions.get('window');

const ORBS = [
  { x: W * 0.12, y: H * 0.08,  size: 220, dy:  70, dx:  20, dur: 5200 },
  { x: W * 0.78, y: H * 0.12,  size: 160, dy: -55, dx: -18, dur: 6800 },
  { x: W * 0.45, y: H * 0.38,  size: 260, dy:  45, dx:  30, dur: 7400 },
  { x: W * 0.85, y: H * 0.55,  size: 130, dy: -65, dx: -22, dur: 5000 },
  { x: W * 0.18, y: H * 0.68,  size: 180, dy:  50, dx:  15, dur: 6200 },
  { x: W * 0.62, y: H * 0.82,  size: 140, dy: -40, dx: -25, dur: 4800 },
  { x: W * 0.35, y: H * 0.92,  size: 100, dy:  35, dx:  10, dur: 5800 },
];

function Orb({ x, y, size, dy, dx, dur, color }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const offset = Math.random() * dur;
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1, duration: dur,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0, duration: dur,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      ).start();
    }, offset);
  }, []);

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, dy] });
  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [0, dx] });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: 0.055,
        transform: [{ translateY }, { translateX }],
      }}
    />
  );
}

export default function FloatingBg({ color = '#00ee77' }) {
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}
    >
      {ORBS.map((o, i) => (
        <Orb key={i} {...o} color={color} />
      ))}
    </View>
  );
}
