import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { RoomPicture } from '@/components/RoomPicture';
import { carriedLamp, takeLamp } from '@/lib/lampHandoff';
import { useReduceMotion } from '@/lib/motion';
import { tellLamp } from '@/lib/openingStage';
import type { LampState } from '@/lib/triadTypes';

export const LAMP_LIT: Record<LampState, number> = {
  go: require('../../assets/images/lamp/lamp-go.webp'),
  slow: require('../../assets/images/lamp/lamp-slow.webp'),
  pause: require('../../assets/images/lamp/lamp-pause.webp'),
};
export const LAMP_DARK: Record<LampState, number> = {
  go: require('../../assets/images/lamp/lamp-go-off.webp'),
  slow: require('../../assets/images/lamp/lamp-slow-off.webp'),
  pause: require('../../assets/images/lamp/lamp-pause-off.webp'),
};

/** How far the light eases down at the bottom of each breath. */
const BREATH_LOW = 0.84;
const BREATH_MS = 2400;

/**
 * The big glass lamp behind Today. It is dark while the day is being read, lights with one short flicker when
 * the signal arrives, then breathes slowly. With Reduce Motion on it is simply lit. Decorative: the word,
 * the phrase and the reason under it say everything the picture says.
 */
export function LampArt({ state, height }: { state: LampState | null; height: number }) {
  // While the next day loads, the housing stays where it was and only the light goes out.
  const [shown, setShown] = useState<LampState>(() => state ?? carriedLamp() ?? 'slow');
  if (state && state !== shown) setShown(state);

  const focused = useIsFocused();
  const reduce = useReduceMotion();
  const [carried] = useState(carriedLamp);
  const light = useSharedValue(carried ? 1 : 0);

  // Lighting up, once for each new signal.
  useEffect(() => {
    if (state) tellLamp(state);
    // Already lit by the animation that brought the person here.
    const lit = carriedLamp();
    if (lit && !state) { light.value = 1; return; }
    if (state && takeLamp() === state) { light.value = 1; return; }
    if (!state) {
      light.value = withTiming(0, { duration: reduce ? 0 : 260 });
    } else if (reduce) {
      light.value = 1;
    } else {
      light.value = 0;
      light.value = withDelay(120, withSequence(
        withTiming(0.55, { duration: 90 }),
        withTiming(0.18, { duration: 110 }),
        withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) }),
      ));
    }
  }, [state, reduce, light]);

  // The slow breath is separate from the lighting, so returning to the tab never flickers the lamp again.
  const breath = useSharedValue(1);
  useEffect(() => {
    if (!state || reduce || !focused) {
      cancelAnimation(breath);
      breath.value = withTiming(1, { duration: 200 });
      return undefined;
    }
    breath.value = withDelay(1200, withRepeat(
      withTiming(BREATH_LOW, { duration: BREATH_MS, easing: Easing.inOut(Easing.sin) }), -1, true,
    ));
    return () => cancelAnimation(breath);
  }, [state, reduce, focused, breath]);

  const lit = useAnimatedStyle(() => ({ opacity: light.value * breath.value }));

  return (
    <View style={{ height }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <RoomPicture source={LAMP_DARK[shown]} />
      <Animated.View style={[StyleSheet.absoluteFill, lit]}>
        <RoomPicture source={LAMP_LIT[shown]} />
      </Animated.View>
    </View>
  );
}
