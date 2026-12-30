import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { CHECKS, GLASS_HEIGHT, GLASS_WIDTH, LAMP_BOX, LIGHT_DELAY_MS, type Lamps } from '@/lib/checkGlass';
import { useReduceMotion } from '@/lib/motion';
import type { CheckKey } from '@/lib/practiceLamps';
import type { LampState } from '@/lib/triadTypes';

const DARK_GLASS: number = require('../../../assets/images/checks/dark.webp');
const LIT: Record<CheckKey, Record<LampState, number>> = {
  vehicle: {
    go: require('../../../assets/images/checks/vehicle-go.webp'),
    slow: require('../../../assets/images/checks/vehicle-slow.webp'),
    pause: require('../../../assets/images/checks/vehicle-pause.webp'),
  },
  road: {
    go: require('../../../assets/images/checks/road-go.webp'),
    slow: require('../../../assets/images/checks/road-slow.webp'),
    pause: require('../../../assets/images/checks/road-pause.webp'),
  },
  stoplight: {
    go: require('../../../assets/images/checks/stoplight-go.webp'),
    slow: require('../../../assets/images/checks/stoplight-slow.webp'),
    pause: require('../../../assets/images/checks/stoplight-pause.webp'),
  },
};
const STATES: readonly LampState[] = ['go', 'slow', 'pause'];

const BREATH_LOW = 0.86;
const BREATH_MS = 2600;

/** One lamp's light, laid over the dark glass. All three colors wait ready, so an answer never lights late. */
function Light({ check, state, scale, breath, reduce }: { check: CheckKey; state: LampState | null; scale: number; breath: SharedValue<number>; reduce: boolean }) {
  // While a lamp goes dark it keeps the color it had.
  const [shown, setShown] = useState<LampState>(state ?? 'go');
  if (state && state !== shown) setShown(state);
  const light = useSharedValue(state ? 1 : 0);

  useEffect(() => {
    if (reduce) light.value = state ? 1 : 0;
    else if (!state) light.value = withTiming(0, { duration: 260 });
    else {
      light.value = withDelay(LIGHT_DELAY_MS, withSequence(
        withTiming(0.5, { duration: 90 }),
        withTiming(0.2, { duration: 110 }),
        withTiming(1, { duration: 620, easing: Easing.out(Easing.cubic) }),
      ));
    }
  }, [state, reduce, light]);

  const lit = useAnimatedStyle(() => ({ opacity: light.value * breath.value }));
  const box = LAMP_BOX[check];
  return (
    <Animated.View style={[styles.light, { left: box.x * scale, top: box.y * scale, width: box.w * scale, height: box.h * scale }, lit]}>
      {STATES.map((s) => (
        <Image key={s} source={LIT[check][s]} style={[StyleSheet.absoluteFill, { opacity: s === shown ? 1 : 0 }]} contentFit="fill" />
      ))}
    </Animated.View>
  );
}

/**
 * The sphere, the pyramid and the gem at the top of Practice, mirrored from the pictures so they run in the order of
 * the checks. Dark until a check is finished, then lit from inside in
 * the color of the answer. Decorative: the labels under it say everything the picture says.
 */
export function CheckGlass({ lamps, width }: { lamps: Lamps; width: number }) {
  const focused = useIsFocused();
  const reduce = useReduceMotion();
  const scale = width / GLASS_WIDTH;
  const anyLit = CHECKS.some((k) => lamps[k]);
  const breath = useSharedValue(1);
  useEffect(() => {
    if (!anyLit || reduce || !focused) {
      cancelAnimation(breath);
      breath.value = withTiming(1, { duration: 200 });
      return undefined;
    }
    breath.value = withDelay(1400, withRepeat(
      withTiming(BREATH_LOW, { duration: BREATH_MS, easing: Easing.inOut(Easing.sin) }), -1, true,
    ));
    return () => cancelAnimation(breath);
  }, [anyLit, reduce, focused, breath]);

  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width, height: GLASS_HEIGHT * scale, transform: [{ scaleX: -1 }] }}>
      <Image source={DARK_GLASS} style={StyleSheet.absoluteFill} contentFit="fill" />
      {CHECKS.map((k) => <Light key={k} check={k} state={lamps[k]} scale={scale} breath={breath} reduce={reduce} />)}
    </View>
  );
}

const styles = StyleSheet.create({ light: { position: 'absolute' } });
