import React, { useRef, useCallback } from 'react';
import { Animated, Easing } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

let _lastIdx = 0;

const EASING = Easing.out(Easing.cubic);
const DURATION = 260;

export default function withTabTransition(Component, idx) {
  const Screen = function (props) {
    const tx    = useRef(new Animated.Value(0)).current;
    const first = useRef(true);

    useFocusEffect(useCallback(() => {
      if (first.current) { first.current = false; _lastIdx = idx; return; }

      const dir = idx > _lastIdx ? 1 : -1;
      _lastIdx = idx;

      tx.setValue(dir * 28);

      Animated.timing(tx, {
        toValue: 0,
        duration: DURATION,
        easing: EASING,
        useNativeDriver: true,
      }).start();
    }, []));

    return (
      <Animated.View style={{ flex: 1, transform: [{ translateX: tx }] }}>
        <Component {...props} />
      </Animated.View>
    );
  };

  Screen.displayName = `TabTransition(${Component.displayName ?? Component.name})`;
  return Screen;
}
