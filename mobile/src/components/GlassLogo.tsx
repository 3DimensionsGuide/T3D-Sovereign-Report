import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { LENS_COLOR, type LensName } from '@/components/Lens';
import { BEAD, placed, Pool } from '@/components/TriadParts';
import { lightSpot } from '@/lib/opening';
import { stagger } from '@/lib/triadCircuit';

export const LOGO_IMAGE: number = require('../../assets/images/opening/logo.webp');
/** The logo's lights from the top down, the way a signal is read. */
export const LOGO_LENS: readonly LensName[] = ['stoplight', 'vehicle', 'road'];

/** One of the logo's three glass lights. `on` is how lit it is, `glow` how far its light reaches. */
export function LogoLight({ index, width, on, glow, onLoad }: {
  index: number; width: number; on: SharedValue<number>; glow: SharedValue<number>;
  /** Called as each of its two pictures is ready. */
  onLoad?: () => void;
}) {
  const spot = lightSpot(index, width);
  const lens = LOGO_LENS[index]!;
  const pool = spot.radius * 7;
  const lit = useAnimatedStyle(() => ({ opacity: on.value }));
  const halo = useAnimatedStyle(() => ({ opacity: glow.value }));
  return (
    <View style={{ position: 'absolute', left: spot.x, top: spot.y, width: 0, height: 0 }}>
      <Animated.View style={[placed(pool, pool), halo]}><Pool color={LENS_COLOR[lens]} size={pool} /></Animated.View>
      <View style={placed(spot.picture, spot.picture)}>
        <Image source={BEAD[lens].dark} style={StyleSheet.absoluteFill} contentFit="fill" onLoad={onLoad} />
        <Animated.View style={[StyleSheet.absoluteFill, lit]}><Image source={BEAD[lens].lit} style={StyleSheet.absoluteFill} contentFit="fill" onLoad={onLoad} /></Animated.View>
      </View>
    </View>
  );
}

function Resting({ index, width, power, t }: { index: number; width: number; power: SharedValue<number>; t: SharedValue<number> }) {
  const on = useDerivedValue(() => stagger(power.value, index, 3, 0));
  const glow = useDerivedValue(() => on.value * (0.34 + 0.16 * Math.sin((t.value + index / 3) * Math.PI * 2)));
  return <LogoLight index={index} width={width} on={on} glow={glow} />;
}

/**
 * The T3D logo in gold with its three glass lights, standing in the empty dial of the first screen. The lights come on one
 * after another, then glow softly out of step. If the app has just opened they are already lit. Reduce Motion shows them
 * lit and still. Decorative.
 */
export function GlassLogo({ width, reduce, paused, alreadyLit }: { width: number; reduce: boolean; paused: boolean; alreadyLit: boolean }) {
  const power = useSharedValue(reduce || alreadyLit ? 1 : 0);
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) { power.value = 1; return undefined; }
    if (paused) return undefined;
    if (power.value < 1) power.value = withDelay(900, withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }));
    t.value = withRepeat(withTiming(t.value + 1, { duration: 3200, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(t);
  }, [reduce, paused, power, t]);
  return (
    <>
      <Image source={LOGO_IMAGE} style={StyleSheet.absoluteFill} contentFit="fill" />
      <View style={styles.middle}>
        {LOGO_LENS.map((lens, i) => <Resting key={lens} index={i} width={width} power={power} t={t} />)}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  middle: { position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 },
});
