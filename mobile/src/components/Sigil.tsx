import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, Line, Polygon, RadialGradient, Stop } from 'react-native-svg';
import type { ChartResult } from '@/lib/api';
import { useReduceMotion } from '@/lib/motion';
import { pointsAttr, SIGIL_CENTER, sigilGeometry, type Point } from '@/lib/sigil';
import { DIAL_VIEWBOX, gemFacets, litEdges, shade } from '@/lib/sigilMetal';
import { colors } from '@/theme/tokens';

const DIAL = require('../../assets/images/sigil/sigil-dial.webp') as number;

interface Props {
  chart: ChartResult;
  birthTimeKnown: boolean;
  size?: number;
  /** The parts settle into place one after another: Vehicle, then Road, then Stoplight. Keep false inside share images. */
  animate?: boolean;
  /** Change this to play the arrival again. */
  replay?: number;
}

const ARRIVE_MS = 2300;
const C = SIGIL_CENTER;

/** A bent wire: its shadow on the dial, its body, and the bright line along the side that faces the lamp. */
function Wire({ points, width, body, bright }: { points: Point[]; width: number; body: string; bright: string }) {
  return (
    <G>
      <Polygon points={pointsAttr(points.map((p) => ({ x: p.x + 0.7, y: p.y + 1.3 })))} fill="none" stroke="#000000" strokeOpacity={0.5} strokeWidth={width} strokeLinejoin="round" />
      <Polygon points={pointsAttr(points)} fill="none" stroke={body} strokeWidth={width} strokeLinejoin="round" />
      {litEdges(points).map((e, i) => (
        <Line
          key={i} x1={e.litFrom.x} y1={e.litFrom.y} x2={e.litTo.x} y2={e.litTo.y}
          stroke={bright} strokeOpacity={0.12 + 0.88 * e.shine} strokeWidth={width * 0.36} strokeLinecap="round"
        />
      ))}
    </G>
  );
}

/**
 * The T3D Sigil, engraved on a gold and graphite dial. The dial is one picture, the same for everyone; everything on
 * it is drawn from the person's own chart by lib/sigil.ts, so no two are alike.
 * Decorative: it has one description for screen readers, and every fact in it is also written elsewhere on screen.
 */
export function Sigil({ chart, birthTimeKnown, size = 240, animate = false, replay = 0 }: Props) {
  const g = sigilGeometry(chart, birthTimeKnown);
  const reduce = useReduceMotion();
  const play = animate && !reduce;
  const id = useId().replace(/\W/g, '');
  const arrive = useSharedValue(play ? 0 : 1);

  useEffect(() => {
    if (!play) { arrive.value = 1; return; }
    arrive.value = 0;
    arrive.value = withDelay(200, withTiming(1, { duration: ARRIVE_MS, easing: Easing.linear }));
  }, [play, replay, arrive]);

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
          {[...g.triangles].reverse().map((t, i) => (
            <Wire key={i} points={t.points} width={1.85} body={shade('#22A05C', 0.62 + 0.42 * t.opacity)} bright="#B4F7D1" />
          ))}
        </Svg>
      </Animated.View>

      {/* Stoplight: beams between the Sun, Moon and Rising, and the stones that hold them. */}
      <Animated.View style={[StyleSheet.absoluteFill, stoplightIn]}>
        <Svg {...svgProps}>
          <Defs>
            <RadialGradient id={`${id}glow`}>
              <Stop offset="0" stopColor="#E8463F" stopOpacity={0.55} />
              <Stop offset="1" stopColor="#E8463F" stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id={`${id}ruby`} cx="62%" cy="70%" rx="75%" ry="75%">
              <Stop offset="0" stopColor="#FF6A5E" />
              <Stop offset="0.45" stopColor="#C8332F" />
              <Stop offset="1" stopColor="#4A0D0E" />
            </RadialGradient>
            <RadialGradient id={`${id}hollow`} cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0" stopColor="#1A0607" />
              <Stop offset="0.62" stopColor="#3A0C0D" />
              <Stop offset="1" stopColor="#D8443E" />
            </RadialGradient>
          </Defs>
          {g.chords.map((c, i) => (
            <G key={i}>
              {[[7, 0.07], [4.4, 0.11], [2.3, 0.24]].map(([w, o]) => (
                <Line key={w} x1={c.from.x} y1={c.from.y} x2={c.to.x} y2={c.to.y} stroke="#E8463F" strokeOpacity={o} strokeWidth={w} strokeLinecap="round" />
              ))}
              <Line x1={c.from.x} y1={c.from.y} x2={c.to.x} y2={c.to.y} stroke="#FF9F8F" strokeOpacity={0.95} strokeWidth={0.75} />
            </G>
          ))}
          {g.planets.map((p) => {
            const r = p.r * 1.35;
            return (
              <G key={p.name}>
                <Circle cx={p.at.x} cy={p.at.y} r={r * 2.4} fill={`url(#${id}glow)`} />
                <Circle cx={p.at.x + 0.4} cy={p.at.y + 1} r={r + 1.6} fill="#000000" fillOpacity={0.5} />
                <Circle cx={p.at.x} cy={p.at.y} r={r + 1.2} fill="#7A5A1E" stroke="#F0CF7A" strokeWidth={0.5} />
                {/* The Rising is a hollow stone, so it is told from the Sun and Moon by shape as well as size. */}
                <Circle cx={p.at.x} cy={p.at.y} r={r} fill={`url(#${id}${p.name === 'Rising' ? 'hollow' : 'ruby'})`} />
                <Ellipse cx={p.at.x - r * 0.32} cy={p.at.y - r * 0.42} rx={r * 0.3} ry={r * 0.2} fill="#FFFFFF" fillOpacity={0.85} />
              </G>
            );
          })}
        </Svg>
      </Animated.View>

      {/* Vehicle: the amber frame and gem sized by the two profile lines, with the mark of the Type. */}
      <Animated.View style={[StyleSheet.absoluteFill, vehicleIn]}>
        <Svg {...svgProps}>
          <Defs>
            <RadialGradient id={`${id}amber`}>
              <Stop offset="0" stopColor={colors.vehicle} stopOpacity={0.5} />
              <Stop offset="1" stopColor={colors.vehicle} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={C} cy={C} r={26} fill={`url(#${id}amber)`} />
          <Wire points={g.outerDiamond} width={2} body="#B97F22" bright="#FFE3A6" />
          {gemFacets(g.innerDiamond).map((f, i) => <Polygon key={i} points={pointsAttr(f.points)} fill={shade('#F6B443', f.light)} />)}
          <Polygon points={pointsAttr(g.innerDiamond)} fill="none" stroke="#FFDF9E" strokeWidth={0.6} strokeLinejoin="round" />
          {g.centre === 'dot' || g.centre === 'dotRing' ? <Circle cx={C} cy={C} r={1.9} fill={colors.obsidian} /> : null}
          {g.centre === 'dotRing' ? <Circle cx={C} cy={C} r={3.9} fill="none" stroke={colors.obsidian} strokeWidth={0.95} /> : null}
          {g.centre === 'ring' ? <Circle cx={C} cy={C} r={3.2} fill="none" stroke={colors.obsidian} strokeWidth={1.1} strokeDasharray="1.2 1.6" /> : null}
          {g.centre === 'bar' ? <Line x1={C - 3.6} y1={C} x2={C + 3.6} y2={C} stroke={colors.obsidian} strokeWidth={1.8} /> : null}
          {g.centre === 'tick' ? <Line x1={C} y1={C - 3.6} x2={C} y2={C + 3.6} stroke={colors.obsidian} strokeWidth={1.8} /> : null}
        </Svg>
      </Animated.View>
    </View>
  );
}
