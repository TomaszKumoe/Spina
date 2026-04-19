import React, { useRef } from 'react';
import { Animated, Pressable } from 'react-native';

// pressableStyle → layout styles on the outer Pressable (flex, width, etc.)
// style          → visual styles on the inner Animated.View (backgroundColor, borderRadius, etc.)
export default function PressScale({
  children,
  onPress,
  style,
  pressableStyle,
  pressedScale = 0.93,
  tension = 280,
  friction = 12,
  disabled = false,
  ...props
}) {
  const anim = useRef(new Animated.Value(1)).current;

  function pressIn() {
    Animated.spring(anim, {
      toValue: pressedScale,
      useNativeDriver: true,
      tension: 400,
      friction: 10,
    }).start();
  }

  function pressOut() {
    Animated.spring(anim, {
      toValue: 1,
      useNativeDriver: true,
      tension,
      friction,
    }).start();
  }

  return (
    <Pressable
      style={pressableStyle}
      onPress={disabled ? undefined : onPress}
      onPressIn={disabled ? undefined : pressIn}
      onPressOut={disabled ? undefined : pressOut}
      disabled={disabled}
      {...props}
    >
      <Animated.View style={[style, { transform: [{ scale: anim }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
