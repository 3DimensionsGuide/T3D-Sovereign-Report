import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import { LogoLights } from '@/components/LogoLights';
import { Beams, Blades, Gem, GEM_REACH, Stone, StoneDefs, stoneReach } from '@/components/SigilParts';
import { useTilt } from '@/components/intro/useTilt';
import type { ChartResult } from '@/lib/api';
import { lensTap, select } from '@/lib/haptics';
import { ENGRAVE_RADIUS, engravedLetters, nearestTurn, SETTING, type DialSpot } from '@/lib/intro';
import { EASE } from '@/lib/motion';
import { roadBlades, roadTurn, SIGIL_CENTER, sigilGeometry, sunStone, type SigilGeometry } from '@/lib/sigil';
import { DIAL_REACH, DIAL_VIEWBOX } from '@/lib/sigilMetal';
import { fonts } from '@/theme/tokens';

const DIAL = require('../../../assets/images/sigil/sigil-dial.webp') as number;
const LOGO = require('../../../assets/images/logo-t3d-wordmark.png') as number;
const C = SIGIL_CENTER;
const VIEW = DIAL_REACH * 2;
/** The gold rim the light runs round. */
const RIM = 93.4;
const MOVE_MS = 850;
const LEAVE_MS = 520;

export interface DateParts { lifePath: number; sunLongitude: number }

interface Props {
  spot: DialSpot;
  width: number;
  /** The logo in the middle of the empty dial. */
  logo: boolean;
  /** What the birth date alone gives. */
  parts: DateParts | null;
  engraved: { text: string; size: number } | null;
  /** The hour hand's angle, while the time is being chosen. */
  clock: number | null;
  /** The chart is on its way: the light keeps circling the rim. */
  waiting: boolean;
  chart: ChartResult | null;
  birthTimeKnown: boolean;
  /** Everything has landed. Called once for each chart. */
  onSet: () => void;
  /** The parts fade and the dial stands where Today's lamp will be. */
  leaving: boolean;
  reduce: boolean;
  focused: boolean;
}

/** One layer of the dial. Layers nearer the eye slide a little further as the dial leans, which is what gives it depth. */
function Layer({ depth, rx, ry, children }: { depth: number; rx: SharedValue<number>; ry: SharedValue<number>; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: ry.value * depth }, { translateY: -rx.value * depth }] }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

/** Sigil units as a share of the dial, so every part follows the dial's real size. */
const share = (units: number) => `${(units / VIEW) * 100}%` as const;

/** A stone in its own small box, so placing one never redraws the rest of the dial. */
function SetStone({ planet, delay, reduce }: { planet: SigilGeometry['planets'][number]; delay: number; reduce: boolean }) {
  const id = useId().replace(/\W/g, '');
  const reach = stoneReach(planet.r);
  const on = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) { on.value = 1; return; }
    on.value = withDelay(delay, withTiming(1, { duration: 520, easing: Easing.out(Easing.back(1.8)) }));
  // It lands once. The exact birth time can then move the Sun by a hair, which needs no movement of its own.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const left = C - DIAL_REACH;
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, on.value * 1.6), transform: [{ scale: 1.7 - 0.7 * on.value }] }));
  return (
    <Animated.View
      style={[{ position: 'absolute', left: share(planet.at.x - left - reach), top: share(planet.at.y - left - reach), width: share(reach * 2), height: share(reach * 2) }, style]}
    >
      <Svg width="100%" height="100%" viewBox={`${-reach} ${-reach} ${reach * 2} ${reach * 2}`}>
        <Defs><StoneDefs id={id} /></Defs>
        <Stone planet={{ ...planet, at: { x: 0, y: 0 } }} id={id} />
      </Svg>
    </Animated.View>
  );
}

/** The light on the rim: a bright head with a long tail, drawn once and turned. */
function RimLight({ clock, waiting, reduce }: { clock: number | null; waiting: boolean; reduce: boolean }) {
  const turn = useSharedValue(clock ?? 0);
  const on = useSharedValue(0);
  const last = useRef(clock ?? 0);
  const shown = clock !== null || waiting;
  useEffect(() => { on.value = withTiming(shown ? 1 : 0, { duration: reduce ? 0 : 420 }); }, [shown, reduce, on]);
  useEffect(() => {
    if (clock !== null) {
      last.current = nearestTurn(last.current, clock);
      turn.value = reduce ? last.current : withTiming(last.current, { duration: 520, easing: EASE });
    } else if (waiting && !reduce) {
      turn.value = withRepeat(withTiming(last.current + 360, { duration: 1700, easing: Easing.linear }), -1, false);
    } else {
      cancelAnimation(turn);
    }
    return undefined;
  }, [clock, waiting, reduce, turn]);
  const style = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ rotate: `${turn.value}deg` }] }));
  // Every length of tail starts at the head and lies over the longer ones, so the light builds up with no seams.
  const tail = useMemo(() => Array.from({ length: 48 }, (_, i) => {
    const a = ((-90 - 1.5 * (i + 1)) * Math.PI) / 180;
    return `M ${C} ${C - RIM} A ${RIM} ${RIM} 0 0 0 ${(C + RIM * Math.cos(a)).toFixed(2)} ${(C + RIM * Math.sin(a)).toFixed(2)}`;
  }), []);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox={DIAL_VIEWBOX}>
        <Defs>
          <RadialGradient id="rimhead"><Stop offset="0" stopColor="#FFF3CF" stopOpacity={0.9} /><Stop offset="1" stopColor="#FFD778" stopOpacity={0} /></RadialGradient>
        </Defs>
        {tail.map((d) => <Path key={d} d={d} fill="none" stroke="#FFE29A" strokeOpacity={0.044} strokeWidth={10.5} />)}
        <Circle cx={C} cy={C - RIM} r={13} fill="url(#rimhead)" />
      </Svg>
    </Animated.View>
  );
}

/** Each letter stands on the ring by itself. The dark copy just under the gold one is the cut the light does not reach. */
function Engraving({ text, size }: { text: string; size: number }) {
  const letters = useMemo(() => engravedLetters(text, size), [text, size]);
  return (
    <Svg width="100%" height="100%" viewBox={DIAL_VIEWBOX}>
      {letters.map((l, i) => (
        <G key={i} rotation={l.angle} origin={`${C}, ${C}`}>
          <SvgText x={C} y={C - ENGRAVE_RADIUS + 0.55} fill="#000000" fillOpacity={0.8} fontFamily={fonts.bodyBold} fontSize={size} textAnchor="middle">{l.ch}</SvgText>
          <SvgText x={C} y={C - ENGRAVE_RADIUS} fill="#EBCB72" fontFamily={fonts.bodyBold} fontSize={size} textAnchor="middle">{l.ch}</SvgText>
        </G>
      ))}
    </Svg>
  );
}

/**
 * The dial of the first launch. It is the same gold and graphite dial that waits in My Chart, starting empty: each
 * answer sets a real part of it. Decorative for a screen reader; every fact on it is also said in words.
 */
export function IntroDial({ spot, width, logo, parts, engraved, clock, waiting, chart, birthTimeKnown, onSet, leaving, reduce, focused }: Props) {
  const { rx, ry } = useTilt(focused && !reduce && !leaving);
  const id = useId().replace(/\W/g, '');

  // ── Where it stands ──
  // While it moves only its scale changes, which is smooth. Once it has arrived it is drawn again at its real size,
  // because a picture that stays scaled down looks rough on the phone. Both happen in one step, so nothing jumps.
  const size = useSharedValue(spot.size);
  const drawn = useSharedValue(spot.size);
  const cy = useSharedValue(spot.centerY);
  useEffect(() => {
    const duration = reduce ? 0 : leaving ? LEAVE_MS : MOVE_MS;
    size.value = withTiming(spot.size, { duration, easing: EASE });
    cy.value = withTiming(spot.centerY, { duration, easing: EASE });
    drawn.value = withDelay(duration + 60, withTiming(spot.size, { duration: 0 }));
  }, [spot.size, spot.centerY, reduce, leaving, size, drawn, cy]);
  const place = useAnimatedStyle(() => ({
    width: drawn.value,
    height: drawn.value,
    transform: [{ translateX: (width - drawn.value) / 2 }, { translateY: cy.value - drawn.value / 2 }, { scale: size.value / drawn.value }],
  }));
  const lean = useAnimatedStyle(() => ({
    transform: [{ perspective: 900 }, { rotateX: `${rx.value}deg` }, { rotateY: `${ry.value}deg` }],
  }));
  const shine = useAnimatedStyle(() => ({ transform: [{ translateX: -ry.value * 6 }, { translateY: rx.value * 6 }] }));

  const gone = useSharedValue(1);
  useEffect(() => { gone.value = withTiming(leaving ? 0 : 1, { duration: reduce ? 0 : 260 }); }, [leaving, reduce, gone]);
  const partsStyle = useAnimatedStyle(() => ({ opacity: gone.value }));

  // ── The logo in the empty middle ──
  const mark = useSharedValue(logo ? 1 : 0);
  useEffect(() => { mark.value = withTiming(logo ? 1 : 0, { duration: reduce ? 0 : 420, easing: EASE }); }, [logo, reduce, mark]);
  const markStyle = useAnimatedStyle(() => ({ opacity: mark.value, transform: [{ scale: 0.8 + 0.2 * mark.value }] }));

  // ── The Road: blades land one by one from the birth date, then the finished chart turns them to their place ──
  const geometry = useMemo(() => (chart ? sigilGeometry(chart, birthTimeKnown) : null), [chart, birthTimeKnown]);
  const lifePath = parts?.lifePath;
  const blades = useMemo(() => geometry?.triangles ?? (lifePath === undefined ? [] : roadBlades(lifePath, 0)), [geometry, lifePath]);
  const [landed, setLanded] = useState(0);
  const swing = useSharedValue(0);
  useEffect(() => {
    if (!blades.length) { setLanded(0); return undefined; }
    if (reduce || geometry) { setLanded(blades.length); return undefined; }
    setLanded(0);
    swing.value = -75;
    swing.value = withTiming(0, { duration: 1500, easing: EASE });
    const timers = blades.map((_, i) => setTimeout(() => { setLanded(i + 1); select(); }, 120 + i * 95));
    return () => timers.forEach(clearTimeout);
  // The blades land once for each Life Path.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lifePath, reduce]);
  const roadStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.value}deg` }] }));

  // ── The rest of the chart ──
  const [beams, setBeams] = useState(false);
  const [gem, setGem] = useState(false);
  const beamsIn = useSharedValue(0);
  const gemIn = useSharedValue(0);
  const told = useRef<ChartResult | null>(null);
  useEffect(() => {
    if (!chart || !geometry || told.current === chart) return undefined;
    told.current = chart;
    setLanded(geometry.triangles.length);
    if (reduce) {
      setBeams(true); setGem(true); beamsIn.value = 1; gemIn.value = 1; swing.value = 0;
      const t = setTimeout(onSet, 900);
      return () => clearTimeout(t);
    }
    // A third of a turn looks the same, so the blades take the shorter way to their place.
    const turn = roadTurn(chart.numerology.destiny) % 120;
    swing.value = parts ? (turn > 60 ? 120 - turn : -turn) : -75;
    swing.value = withTiming(0, { duration: 1300, easing: EASE });
    beamsIn.value = 0;
    gemIn.value = 0;
    lensTap('road');
    const timers = [
      setTimeout(() => lensTap('stoplight'), SETTING.moon),
      setTimeout(() => { setBeams(true); beamsIn.value = withTiming(1, { duration: 500 }); }, SETTING.beams),
      setTimeout(() => { setGem(true); lensTap('vehicle'); gemIn.value = withTiming(1, { duration: 900, easing: EASE }); }, SETTING.gem),
      setTimeout(onSet, SETTING.done),
    ];
    return () => timers.forEach(clearTimeout);
  // One arrival for each chart.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart, reduce]);
  const beamsStyle = useAnimatedStyle(() => ({ opacity: beamsIn.value }));
  const gemStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, gemIn.value * 2), transform: [{ rotate: `${(gemIn.value - 1) * 45}deg` }, { scale: 0.4 + 0.6 * gemIn.value }],
  }));

  const sun = geometry?.planets[0] ?? (parts ? sunStone(parts.sunLongitude) : null);
  const others = geometry?.planets.slice(1) ?? [];

  return (
    <Animated.View
      pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[styles.dial, place]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, lean]}>
        <Image source={DIAL} style={StyleSheet.absoluteFill} contentFit="fill" />
        {/* The lamp's reflection, which slides across the metal as the dial leans. */}
        <View style={styles.face}>
          <Animated.View style={[StyleSheet.absoluteFill, shine]}>
            <Svg width="100%" height="100%" viewBox="0 0 100 100">
              <Defs>
                <RadialGradient id={`${id}shine`}>
                  <Stop offset="0" stopColor="#FFF0CD" stopOpacity={0.13} />
                  <Stop offset="1" stopColor="#FFF0CD" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Circle cx={40} cy={22} r={44} fill={`url(#${id}shine)`} />
            </Svg>
          </Animated.View>
        </View>

        <Animated.View style={[StyleSheet.absoluteFill, partsStyle]}>
          <RimLight clock={clock} waiting={waiting} reduce={reduce} />
          {engraved?.text ? <Layer depth={0.12} rx={rx} ry={ry}><Engraving text={engraved.text} size={engraved.size} /></Layer> : null}

          {landed > 0 ? (
            <Layer depth={0.28} rx={rx} ry={ry}>
              <Animated.View style={[StyleSheet.absoluteFill, roadStyle]}>
                <Svg width="100%" height="100%" viewBox={DIAL_VIEWBOX}><Blades triangles={blades} count={landed} /></Svg>
              </Animated.View>
            </Layer>
          ) : null}

          <Layer depth={0.55} rx={rx} ry={ry}>
            {beams && geometry ? (
              <Animated.View style={[StyleSheet.absoluteFill, beamsStyle]}>
                <Svg width="100%" height="100%" viewBox={DIAL_VIEWBOX}><Beams chords={geometry.chords} /></Svg>
              </Animated.View>
            ) : null}
            {sun ? <SetStone planet={sun} delay={900} reduce={reduce} /> : null}
            {others.map((p, i) => <SetStone key={p.name} planet={p} delay={i ? SETTING.rising : SETTING.moon} reduce={reduce} />)}
          </Layer>

          {gem && geometry ? (
            <Layer depth={0.8} rx={rx} ry={ry}>
              <View style={styles.middle}>
                <Animated.View style={[styles.gem, gemStyle]}>
                  <Svg width="100%" height="100%" viewBox={`${C - GEM_REACH} ${C - GEM_REACH} ${GEM_REACH * 2} ${GEM_REACH * 2}`}>
                    <Gem geometry={geometry} id={id} />
                  </Svg>
                </Animated.View>
              </View>
            </Layer>
          ) : null}

          <Layer depth={0.5} rx={rx} ry={ry}>
            <View style={styles.middle}>
              <Animated.View style={[styles.logo, markStyle]}>
                <Image source={LOGO} contentFit="contain" style={StyleSheet.absoluteFill} />
                <LogoLights reduce={reduce} paused={!focused || !logo} />
              </Animated.View>
            </View>
          </Layer>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dial: { position: 'absolute', left: 0, top: 0 },
  // Just inside the gold rim.
  face: { position: 'absolute', left: '6%', right: '6%', top: '6%', bottom: '6%', borderRadius: 999, overflow: 'hidden' },
  gem: { width: share(GEM_REACH * 2), height: share(GEM_REACH * 2) },
  middle: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  // The logo is 694 by 506, so the box keeps that shape and the lettering is never squashed.
  logo: { width: '50%', aspectRatio: 694 / 506 },
});
