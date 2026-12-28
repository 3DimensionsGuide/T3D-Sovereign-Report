import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Defs } from 'react-native-svg';
import { Beams, Blades, Gem, Stone, StoneDefs } from '@/components/SigilParts';
import type { ChartResult } from '@/lib/api';
import { useReduceMotion } from '@/lib/motion';
import { sigilGeometry } from '@/lib/sigil';
import { DIAL_VIEWBOX } from '@/lib/sigilMetal';

const DIAL = require('../../assets/images/sigil/sigil-dial.webp') as number;

interface Props {
  chart: ChartResult;
  birthTimeKnown: boolean;
  size?: number;
  /** The parts settle into place one after another: Vehicle, then Road, then Stoplight. Keep false inside share images. */
  animate?: boolean;
  /** Holds the arrival until the page is on screen. */
  wait?: boolean;
  /** Change this to play the arrival again. */
  replay?: number;
}

const ARRIVE_MS = 2300;

/**
 * The T3D Sigil, engraved on a gold and graphite dial. The dial is one picture, the same for everyone; everything on
 * it is drawn from the person's own chart by lib/sigil.ts, so no two are alike.
 * Decorative: it has one description for screen readers, and every fact in it is also written elsewhere on screen.
 */
export function Sigil({ chart, birthTimeKnown, size = 240, animate = false, wait = false, replay = 0 }: Props) {
  const g = sigilGeometry(chart, birthTimeKnown);
  const reduce = useReduceMotion();
  const play = animate && !reduce;
  const id = useId().replace(/\W/g, '');
  const arrive = useSharedValue(play ? 0 : 1);

  useEffect(() => {
    if (!play) { arrive.value = 1; return; }
    arrive.value = 0;
    if (wait) return;
    arrive.value = withDelay(200, withTiming(1, { duration: ARRIVE_MS, easing: Easing.linear }));
  }, [play, wait, replay, arrive]);

  const vehicleIn = useAnimatedStyle(() => {
    const t = Easing.out(Easing.cubic)(interpolate(arrive.value, [0, 0.35], [0, 1], 'clamp'));
    return { opacity: t, transform: [{ scale: 0.7 + 0.3 * t }] };
  });
  // The Road turns into its place, as the hands of a watch are set.
  const roadIn = useAnimatedStyle(() => {
    const t = Easing.out(Easing.cubic)(interpolate(arrive.value, [0.15, 0.85], [0, 1], 'clamp'));
    return { opacity: interpolate(arrive.value, [0.15, 0.4], [0, 1], 'clamp'), transform: [{ rotate: `${(t - 1) * 75}deg` }] };
  });
  const stoplightIn = useAnimatedStyle(() => ({ opacity: interpolate(arrive.value, [0.74, 1], [0, 1], 'clamp') }));

  const svgProps = { width: size, height: size, viewBox: DIAL_VIEWBOX } as const;

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Your T3D Sigil: a drawing made from your chart, with your Vehicle at the center, your Road around it, and your Stoplight on the outer ring."
    >
      <Image source={DIAL} style={StyleSheet.absoluteFill} contentFit="fill" />

      {/* Road: one emerald blade for each step of the Life Path, the largest underneath. */}
      <Animated.View style={[StyleSheet.absoluteFill, roadIn]}>
        <Svg {...svgProps}>
          <Blades triangles={g.triangles} />
        </Svg>
      </Animated.View>

      {/* Stoplight: beams between the Sun, Moon and Rising, and the stones that hold them. */}
      <Animated.View style={[StyleSheet.absoluteFill, stoplightIn]}>
        <Svg {...svgProps}>
          <Defs><StoneDefs id={id} /></Defs>
          <Beams chords={g.chords} />
          {g.planets.map((p) => <Stone key={p.name} planet={p} id={id} />)}
        </Svg>
      </Animated.View>

      {/* Vehicle: the amber frame and gem sized by the two profile lines, with the mark of the Type. */}
      <Animated.View style={[StyleSheet.absoluteFill, vehicleIn]}>
        <Svg {...svgProps}>
          <Gem geometry={g} id={id} />
        </Svg>
      </Animated.View>
    </View>
  );
}
