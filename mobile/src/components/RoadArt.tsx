import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { EASE, useReduceMotion } from '@/lib/motion';
import { useRoadPick } from '@/store/useRoadPick';
import { chosenTrail, crossLine, monthLabels, ribbon, ROAD_HEIGHT, ROAD_WIDTH, roadHalfWidth, tipLabels, trailBox, type MonthMark, type Trail } from '@/lib/roadHero';
import { colors, fonts } from '@/theme/tokens';

const NIGHT_ROAD = require('../../assets/images/road/night-road.webp') as number;

/** Trail light: a deep body color and the pale core that makes it read as light rather than paint. */
const LIGHT: Record<Trail['nature'], { body: string; core: string; text: string }> = {
  friction: { body: '#E8463F', core: '#FFD3C9', text: '#FFC2B8' },
  flow: { body: '#35C27B', core: '#D3FFE4', text: '#BDF3D2' },
  neutral: { body: '#A9A9B4', core: '#FFFFFF', text: colors.parchment },
};

/** Soft light around a trail, built from wider and fainter strips: a blur would cost the phone far more. */
const HALO = [{ w: 0.46, o: 0.045 }, { w: 0.38, o: 0.06 }, { w: 0.31, o: 0.075 }, { w: 0.25, o: 0.09 }, { w: 0.2, o: 0.12 }, { w: 0.165, o: 0.16 }] as const;
/** The strands of one trail, like the lamps of cars in a long exposure. */
const STRANDS = [{ at: -0.055, w: 0.034 }, { at: 0, w: 0.048 }, { at: 0.055, w: 0.034 }] as const;

const endOf = (trail: Trail) => (trail.beyond ? Infinity : Math.max(trail.end, 0.5));

/** The gradients a drawing needs. Every trail melts away at the bottom, where the picture does. */
function Lights({ id, natures }: { id: string; natures: readonly Trail['nature'][] }) {
  return (
    <Defs>
      {natures.flatMap((n) => (['body', 'core'] as const).map((part) => (
        <LinearGradient key={`${part}-${n}`} id={`${id}-${part}-${n}`} gradientUnits="userSpaceOnUse" x1="0" y1="590" x2="0" y2="722">
          <Stop offset="0" stopColor={LIGHT[n][part]} stopOpacity={1} />
          <Stop offset="1" stopColor={LIGHT[n][part]} stopOpacity={0} />
        </LinearGradient>
      )))}
      {natures.map((n) => (
        <RadialGradient key={n} id={`${id}-head-${n}`}>
          <Stop offset="0" stopColor={LIGHT[n].core} stopOpacity={0.95} />
          <Stop offset="0.4" stopColor={LIGHT[n].body} stopOpacity={0.7} />
          <Stop offset="1" stopColor={LIGHT[n].body} stopOpacity={0} />
        </RadialGradient>
      ))}
    </Defs>
  );
}

function Head({ trail, id, opacity }: { trail: Trail; id: string; opacity: number }) {
  if (trail.beyond) return null;
  const half = roadHalfWidth(trail.end);
  return <Ellipse cx={trail.tip.x} cy={trail.tip.y} rx={half * 0.15} ry={half * 0.07} fill={`url(#${id}-head-${trail.nature})`} fillOpacity={opacity} />;
}

/** Every trail at rest, with the month lines. Drawn once: a tap never touches it. */
const RestingRoad = memo(function RestingRoad({ trails, months, width }: { trails: Trail[]; months: MonthMark[]; width: number }) {
  return (
    <Svg width={width} height={(ROAD_HEIGHT * width) / ROAD_WIDTH} viewBox={`0 0 ${ROAD_WIDTH} ${ROAD_HEIGHT}`}>
      <Lights id="rest" natures={['friction', 'flow', 'neutral']} />
      {months.map((m) => <Path key={m.day} d={crossLine(m.day)} stroke={colors.parchment} strokeOpacity={0.24} strokeWidth={1} />)}
      {trails.map((t) => (
        <G key={t.key}>
          {HALO.map((h) => <Path key={h.w} d={ribbon(t.across, h.w, endOf(t))} fill={`url(#rest-body-${t.nature})`} fillOpacity={h.o * 0.7} />)}
          {STRANDS.map((s) => (
            <G key={s.at}>
              <Path d={ribbon(t.across + s.at, s.w, endOf(t))} fill={`url(#rest-body-${t.nature})`} />
              <Path d={ribbon(t.across + s.at, s.w * 0.52, endOf(t))} fill={`url(#rest-core-${t.nature})`} fillOpacity={0.38} />
            </G>
          ))}
          <Head trail={t} id="rest" opacity={0.75} />
        </G>
      ))}
    </Svg>
  );
});

/**
 * The white heat of one trail, on a layer of its own over the resting road. It is drawn ahead of time and only its
 * opacity changes, so picking a trail costs the phone almost nothing.
 */
const TrailHeat = memo(function TrailHeat({ trail, trails, scale }: { trail: Trail; trails: Trail[]; scale: number }) {
  const on = useRoadPick((r) => chosenTrail(trails, r.picked)?.key === trail.key);
  const reduce = useReduceMotion();
  const heat = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    heat.value = reduce ? (on ? 1 : 0) : withTiming(on ? 1 : 0, { duration: on ? 120 : 200 });
  }, [on, reduce, heat]);
  const shown = useAnimatedStyle(() => ({ opacity: heat.value }));
  const box = trailBox(trail);
  const id = `hot${trail.index}`;
  const place = { left: box.x * scale, top: box.y * scale, width: box.width * scale, height: box.height * scale };
  return (
    <Animated.View style={[styles.layer, place, shown]}>
      <Svg width={place.width} height={place.height} viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}>
        <Lights id={id} natures={[trail.nature]} />
        {HALO.map((h) => <Path key={h.w} d={ribbon(trail.across, h.w, endOf(trail))} fill={`url(#${id}-body-${trail.nature})`} fillOpacity={h.o * 0.45} />)}
        {STRANDS.map((s) => <Path key={s.at} d={ribbon(trail.across + s.at, s.w * 0.52, endOf(trail))} fill={`url(#${id}-core-${trail.nature})`} />)}
        <Head trail={trail} id={id} opacity={0.8} />
      </Svg>
    </Animated.View>
  );
});

/** The dates over the trails, and the month names. */
const RoadLabels = memo(function RoadLabels({ trails, months, scale }: { trails: Trail[]; months: MonthMark[]; scale: number }) {
  const picked = useRoadPick((r) => r.picked);
  const chosen = chosenTrail(trails, picked)?.index ?? -1;
  const tips = tipLabels(trails, chosen);
  return (
    <>
      {monthLabels(months, tips).map((m) => (
        <Text key={m.text} allowFontScaling={false} style={[styles.month, { left: m.x * scale, top: m.y * scale }]}>{m.text}</Text>
      ))}
      {tips.map((l) => (
        <Text
          key={l.index}
          allowFontScaling={false}
          numberOfLines={1}
          style={[
            styles.tip,
            { left: l.x * scale - 60, top: l.y * scale, color: LIGHT[trails.find((t) => t.index === l.index)!.nature].text },
            l.index === chosen && styles.tipChosen,
          ]}
        >
          {l.text}
        </Text>
      ))}
    </>
  );
});

interface Props {
  trails: Trail[];
  months: MonthMark[];
  width: number;
}

/**
 * The night road with one trail of light for each slow transit, ending on the day the transit ends. The trails
 * drive up the road once when they arrive; with Reduce Motion on they are simply there. Decorative: the card and
 * the buttons over the road say everything it shows.
 */
export const RoadArt = memo(function RoadArt({ trails, months, width }: Props) {
  const reduce = useReduceMotion();
  const scale = width / ROAD_WIDTH;
  const height = ROAD_HEIGHT * scale;
  const drive = useSharedValue(0);
  const ready = trails.length > 0;

  useEffect(() => {
    if (!ready) { drive.value = 0; return; }
    drive.value = reduce ? 1 : withDelay(150, withTiming(1, { duration: 1400, easing: EASE }));
  }, [ready, reduce, drive]);

  // A window slides up while the drawing inside it slides down by the same amount, so the trails stay put and are
  // uncovered from the bottom. Only transforms move.
  const windowUp = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - drive.value) * height }] }));
  const holdStill = useAnimatedStyle(() => ({ transform: [{ translateY: -(1 - drive.value) * height }] }));
  const labelsIn = useAnimatedStyle(() => ({ opacity: Math.max(0, drive.value * 4 - 3) }));

  return (
    <View style={{ width, height }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Image source={NIGHT_ROAD} style={StyleSheet.absoluteFill} contentFit="fill" />
      <Animated.View style={[StyleSheet.absoluteFill, styles.window, windowUp]}>
        <Animated.View style={[StyleSheet.absoluteFill, holdStill]}>
          <RestingRoad trails={trails} months={months} width={width} />
          {trails.map((t) => <TrailHeat key={t.key} trail={t} trails={trails} scale={scale} />)}
        </Animated.View>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, labelsIn]}>
        <RoadLabels trails={trails} months={months} scale={scale} />
      </Animated.View>
    </View>
  );
});

const styles = StyleSheet.create({
  window: { overflow: 'hidden' },
  layer: { position: 'absolute' },
  month: { position: 'absolute', fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 16, color: colors.parchmentMuted },
  tip: {
    position: 'absolute', width: 120, textAlign: 'center', fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 17,
    textShadowColor: colors.obsidian, textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 },
  },
  tipChosen: { color: colors.parchment },
});
