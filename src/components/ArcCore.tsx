import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { colors, radii } from '@/constants/theme';
import type { CoreState } from '@/types/chat';

interface ArcCoreProps {
  state: CoreState;
  size?: number;
  lowMotion?: boolean;
}

/**
 * Lightweight Jarvis arc-reactor core using only native-driver transforms/opacity
 * so it stays smooth on Snapdragon 662 / Adreno 610 (Redmi 9 Power).
 */
export function ArcCore({ state, size = 38, lowMotion = false }: ArcCoreProps) {
  const pulse = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    if (lowMotion) {
      pulse.setValue(1);
      glow.setValue(state === 'idle' ? 0.45 : 0.9);
      return;
    }

    const duration = state === 'thinking' ? 420 : state === 'speaking' ? 600 : 1800;
    const scaleTo = state === 'idle' ? 1.08 : 1.18;

    const animation = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: scaleTo,
            duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(glow, {
            toValue: 1,
            duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(glow, {
            toValue: 0.35,
            duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [glow, lowMotion, pulse, state]);

  const coreColor =
    state === 'thinking'
      ? colors.local
      : state === 'speaking'
        ? colors.online
        : colors.accent;

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Animated.View
        style={[
          styles.outerRing,
          {
            width: size,
            height: size,
            borderColor: coreColor,
            opacity: glow,
            transform: [{ scale: pulse }],
          },
        ]}
      />
      <View
        style={[
          styles.innerRing,
          {
            width: size * 0.68,
            height: size * 0.68,
            borderColor: coreColor,
          },
        ]}
      >
        <View
          style={[
            styles.centerDot,
            {
              width: size * 0.28,
              height: size * 0.28,
              backgroundColor: coreColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerRing: {
    position: 'absolute',
    borderRadius: radii.pill,
    borderWidth: 1.5,
    backgroundColor: colors.accentSoft,
  },
  innerRing: {
    borderRadius: radii.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  centerDot: {
    borderRadius: radii.pill,
  },
});
