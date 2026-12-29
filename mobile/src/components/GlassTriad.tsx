import { useCallback, useEffect, useId, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { PanResponder, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import { useIsFocused } from 'expo-router';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { LENS_COLOR, LENS_LABEL, LENS_TEXT, type LensName } from '@/components/Lens';
import { Pressable } from '@/components/Pressable';
import type { ChartResult } from '@/lib/api';
import {
  answer, clampTurn, COIN, COIN_PICTURE, coinFrame, CORNER, GEM, glassFrame, lay, lit, LAP_MS, LAYERS, PYRAMID, RAIL_PICTURE, RING, ROOM, RUN,
  runner, RUSH_MS, seen, SIDES, SPHERE, spoke, SWAY, SWAY_MS, swayTime, TURN_PER_POINT, unitOf,
} from '@/lib/glassTriad';
import { lensTap, tap } from '@/lib/haptics';
import { useReduceMotion } from '@/lib/motion';
import { isTurning } from '@/lib/star';
import { mixHex } from '@/lib/triadCircuit';
import { useSheet } from '@/lib/useSheet';
import { colors, fonts, labelStyle } from '@/theme/tokens';

const GEMS: number = require('../../assets/images/triad/gem.webp');
const PYRAMIDS: number = require('../../assets/images/triad/pyramid.webp');
const COINS: number = require('../../assets/images/triad/coin.webp');
const RING_PICTURE: number = require('../../assets/images/triad/ring.webp');
/** Each piece facing the reader, dark and lit. The lit ones show whenever a sheet is not loaded. */
const STILL = {
  vehicle: { dark: require('../../assets/images/triad/gem-dark.webp') as number, lit: require('../../assets/images/triad/gem-lit.webp') as number },
  road: { dark: require('../../assets/images/triad/pyramid-dark.webp') as number, lit: require('../../assets/images/triad/pyramid-lit.webp') as number },
  stoplight: { dark: require('../../assets/images/triad/sphere-dark.webp') as number, lit: require('../../assets/images/triad/sphere-lit.webp') as number },
  coin: require('../../assets/images/triad/coin-front.webp') as number,
} as const;
const ROD: readonly number[] = [
  require('../../assets/images/triad/rod-0.webp'), require('../../assets/images/triad/rod-1.webp'), require('../../assets/images/triad/rod-2.webp'),
];
const LIGHT: readonly number[] = [
  require('../../assets/images/triad/light-0.webp'), require('../../assets/images/triad/light-1.webp'), require('../../assets/images/triad/light-2.webp'),
];
const SIZE = {
  vehicle: { width: GEM.width, height: GEM.height, drop: 0 },
  road: { width: PYRAMID.width, height: PYRAMID.height, drop: PYRAMID.below },
  stoplight: { width: SPHERE, height: SPHERE, drop: 0 },
} as const;
const LAYER_ORDER = ['back', 'light', 'front'] as const;
const POWER_MS = 1500;
/** The pictures stay this long after the page is left, so nothing jumps while the next one fades in. */
const LINGER_MS = 450;

/** The lights come on one by one the first time the Triad is seen after the app opens. */
let arrived = false;

interface Clock {
  /** How far the object is turned, in degrees. */
  turn: SharedValue<number>;
  /** 0 while dark, 1 once every light is on. */
  on: SharedValue<number>;
  /** The slow light: 0 to 3 is one lap, and it keeps counting. */
  lap: SharedValue<number>;
  /** The quick light a tap on the coin sends: 0 to 3 once. */
  rush: SharedValue<number>;
  /** All the corners glowing at once, fading from 1. */
  flash: SharedValue<number>;
}

/** Something this size, in points, standing on the middle of the picture. A transform moves it from there. */
const placed = (width: number, height: number) => ({ position: 'absolute' as const, left: -width / 2, top: -height / 2, width, height });

/** One picture cut from a sheet. `over` is the next one, laid on top as the object moves between the two. */
function Cut({ sheet, coin = false, over = false, width, height, columns, rows, turn }: {
  sheet: ImageRef; coin?: boolean; over?: boolean; width: number; height: number; columns: number; rows: number; turn: SharedValue<number>;
}) {
  const place = useAnimatedStyle(() => {
    const f = coin ? coinFrame(turn.value) : glassFrame(turn.value);
    const i = over ? f.next : f.index;
    return { opacity: over ? f.blend : 1, transform: [{ translateX: -(i % columns) * width }, { translateY: -Math.floor(i / columns) * height }] };
  });
  const narrow = useAnimatedStyle(() => {
    if (!coin) return { transform: [{ scaleX: 1 }] };
    const f = coinFrame(turn.value);
    return { transform: [{ scaleX: over ? f.nextWidth : f.width }] };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.cut, narrow]}>
      <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: width * columns, height: height * rows }, place]}>
        <Image source={sheet} style={StyleSheet.absoluteFill} contentFit="fill" />
      </Animated.View>
    </Animated.View>
  );
}

/** The amber gem or the green pyramid as it turns. */
function Turning({ sheet, shape, unit, turn }: { sheet: ImageRef; shape: typeof GEM | typeof PYRAMID; unit: number; turn: SharedValue<number> }) {
  const size = { sheet, turn, width: shape.width * unit, height: shape.height * unit, columns: shape.columns, rows: shape.rows };
  return (<><Cut {...size} /><Cut {...size} over /></>);
}

/** A pool of light, brightest in the middle. */
function Pool({ color, size, core = false }: { color: string; size: number; core?: boolean }) {
  const id = `pool${useId().replace(/\W/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={core ? mixHex(color, '#FFFFFF', 0.8) : color} stopOpacity={core ? 1 : 0.7} />
          <Stop offset={core ? '0.16' : '0.3'} stopColor={core ? mixHex(color, '#FFFFFF', 0.45) : color} stopOpacity={core ? 0.75 : 0.32} />
          <Stop offset={core ? '0.42' : '0.62'} stopColor={color} stopOpacity={core ? 0.22 : 0.08} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={50} cy={50} r={50} fill={`url(#${id})`} />
    </Svg>
  );
}

/** One layer of one side: a gold rod, or the line of light between the two. */
function Rail({ side, layer, unit, clock }: { side: number; layer: keyof typeof LAYERS; unit: number; clock: Clock }) {
  const { turn, on } = clock;
  const width = RAIL_PICTURE.width * unit;
  const height = RAIL_PICTURE.height * unit;
  const flip = LAYERS[layer].flip ? -1 : 1;
  const place = useAnimatedStyle(() => {
    const p = lay(side, layer, turn.value, unit);
    return {
      opacity: layer === 'light' ? 0.12 + 0.88 * lit(3, on.value) : 0.55 + 0.45 * lit(3, on.value),
      transform: [{ translateX: p.x }, { translateY: p.y }, { rotate: `${p.angle}deg` }, { scaleX: p.stretch }, { scaleY: flip }],
    };
  });
  return (
    <Animated.View style={[placed(width, height), place]}>
      <Image source={layer === 'light' ? LIGHT[side] : ROD[side]} style={StyleSheet.absoluteFill} contentFit="fill" />
    </Animated.View>
  );
}

function Spoke({ corner, unit, turn }: { corner: LensName; unit: number; turn: SharedValue<number> }) {
  const place = useAnimatedStyle(() => {
    const p = spoke(corner, turn.value, unit);
    return { transform: [{ translateX: p.x }, { translateY: p.y }, { rotate: `${p.angle}deg` }, { scaleX: p.length / unit }] };
  });
  return <Animated.View style={[placed(unit, 1.25), styles.spoke, place]} />;
}

/** A corner: its glow, its gold ring, and its piece of glass, dark until its light comes on. */
function Corner({ lens, index, unit, clock, children }: { lens: LensName; index: number; unit: number; clock: Clock; children: ReactNode }) {
  const { turn, on, lap, rush, flash } = clock;
  const { x, z } = CORNER[lens];
  const size = SIZE[lens];
  const pool = 1.7 * unit;
  const at = useAnimatedStyle(() => {
    const p = seen(x, 0, z, turn.value, unit);
    return { transform: [{ translateX: p.x }, { translateY: p.y }, { scale: p.scale }] };
  });
  const ring = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.cos((turn.value * Math.PI) / 180) }] }));
  const glow = useAnimatedStyle(() => {
    const own = lit(index, on.value);
    const rushing = rush.value > 0 && rush.value < 3;
    const catching = 1 - Math.abs(own * 2 - 1);
    const passing = answer(index, rushing ? rush.value : lap.value) * (rushing ? 1 : 0.4) * lit(3, on.value);
    return { opacity: Math.min(1, 0.22 * own + 0.7 * catching + 0.7 * passing + 0.7 * flash.value) };
  });
  const dark = useAnimatedStyle(() => ({ opacity: lit(index, on.value) >= 1 ? 0 : 1 }));
  const light = useAnimatedStyle(() => ({ opacity: lit(index, on.value) }));
  const picture = placed(size.width * unit, size.height * unit);
  return (
    <Animated.View style={[styles.point, at]}>
      <Animated.View style={[placed(pool, pool), glow]}><Pool color={LENS_COLOR[lens]} size={pool} /></Animated.View>
      <Animated.View style={[placed(RING * unit, RING * unit), ring]}>
        <Image source={RING_PICTURE} style={StyleSheet.absoluteFill} contentFit="fill" />
      </Animated.View>
      <View style={[picture, { marginTop: size.drop * unit }]}>
        <Animated.View style={[StyleSheet.absoluteFill, dark]}><Image source={STILL[lens].dark} style={StyleSheet.absoluteFill} contentFit="fill" /></Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, light]}>{children}</Animated.View>
      </View>
    </Animated.View>
  );
}

function Coin({ sheet, unit, turn }: { sheet: ImageRef | null; unit: number; turn: SharedValue<number> }) {
  const side = COIN_PICTURE.size * unit;
  const size = { width: side, height: side, columns: COIN_PICTURE.columns, rows: COIN_PICTURE.rows, turn, coin: true };
  const { x, y } = seen(COIN.x, 0, COIN.z, 0, unit);
  return (
    <View style={[placed(side, side), { transform: [{ translateX: x }, { translateY: y }] }]}>
      {sheet ? (
        <>
          <Cut {...size} sheet={sheet} />
          <Cut {...size} sheet={sheet} over />
        </>
      ) : null}
      <Image source={STILL.coin} style={[StyleSheet.absoluteFill, { opacity: sheet ? 0 : 1 }]} contentFit="fill" />
    </View>
  );
}

/** The light that runs along one side. */
function Runner({ side, unit, clock }: { side: number; unit: number; clock: Clock }) {
  const { turn, on, lap, rush } = clock;
  const size = 0.62 * unit;
  const place = useAnimatedStyle(() => {
    const rushing = rush.value > 0 && rush.value < 3;
    const r = runner(side, rushing ? rush.value : lap.value, turn.value, unit);
    return {
      opacity: r.light * (rushing ? 1 : 0.7) * lit(3, on.value),
      transform: [{ translateX: r.x }, { translateY: r.y }, { scale: rushing ? 1 : 0.6 }],
    };
  });
  const color = mixHex(LENS_COLOR[RUN[side]!], LENS_COLOR[RUN[(side + 1) % 3]!], 0.4);
  return <Animated.View style={[placed(size, size), place]}><Pool color={color} size={size} core /></Animated.View>;
}

interface Props {
  chart: ChartResult;
  /** Each corner opens that lens's reading. */
  onOpenLens: (lens: LensName) => void;
  /** The page calls this as it scrolls, so the Triad moves only while it is on the screen. */
  checkSeen: MutableRefObject<(() => void) | null>;
}

/**
 * The reader's own Triad on My Chart: an amber gem, a green pyramid and a red sphere held in gold around a T3D coin. It
 * sways slowly and light runs along its sides. A finger slid across it turns it, a tap on the coin sends light round it,
 * and each corner opens its reading. The words beside each corner say everything the glass shows.
 */
export function GlassTriad({ chart, onOpenLens, checkSeen }: Props) {
  const reduce = useReduceMotion();
  const focused = useIsFocused();
  const { height: windowHeight } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const unit = unitOf(width);
  const stage = useRef<View | null>(null);
  /** Enough of it is on the screen to be watched. */
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);
  /** The page is open, or was a moment ago. */
  const [awake, setAwake] = useState(focused);
  if (focused && !awake) setAwake(true);

  const turn = useSharedValue(0);
  const on = useSharedValue(arrived || reduce ? 1 : 0);
  const lap = useSharedValue(0);
  const rush = useSharedValue(0);
  const flash = useSharedValue(0);
  const clock: Clock = { turn, on, lap, rush, flash };

  const gems = useSheet(GEMS, awake);
  const pyramids = useSheet(PYRAMIDS, awake);
  const coins = useSheet(COINS, awake);
  const ready = gems !== null && pyramids !== null && coins !== null;

  useEffect(() => {
    if (focused) return undefined;
    const timer = setTimeout(() => { turn.value = 0; setAwake(false); }, LINGER_MS);
    return () => clearTimeout(timer);
  }, [focused, turn]);

  useEffect(() => {
    const check = () => stage.current?.measureInWindow((_x, top, _w, h) => {
      if (h > 0) setInView(top + h * 0.6 < windowHeight - 60 && top + h * 0.4 > 40);
    });
    // The page calls this on every step of a scroll. Looking about ten times a second is enough.
    let timer: ReturnType<typeof setTimeout> | null = null;
    checkSeen.current = () => { timer ??= setTimeout(() => { timer = null; check(); }, 90); };
    checkSeen.current();
    return () => { checkSeen.current = null; if (timer) clearTimeout(timer); };
  }, [checkSeen, focused, windowHeight]);

  const running = focused && inView && !held;

  // The lights, once.
  useEffect(() => {
    if (reduce) { on.value = 1; return; }
    if (!running || arrived) return;
    arrived = true;
    on.value = withDelay(200, withTiming(1, { duration: POWER_MS, easing: Easing.linear }));
  }, [reduce, running, on]);

  // The slow light.
  useEffect(() => {
    if (reduce || !running) return undefined;
    // One full lap from wherever it stopped, so coming back carries on instead of jumping.
    lap.value = withRepeat(withTiming(lap.value + 3, { duration: LAP_MS, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(lap);
  }, [reduce, running, lap]);

  /** Where a finger left it, and how it should glide on from there. */
  const letGo = useRef<number | null>(null);
  // The sway. It needs the pictures of every angle, and it waits for the lights the first time.
  useEffect(() => {
    if (reduce || !running || !ready) return undefined;
    const from = letGo.current ?? turn.value;
    const glide = letGo.current !== null;
    letGo.current = null;
    const first = from > 0 ? -SWAY : SWAY;
    const sway = { easing: Easing.inOut(Easing.sin) };
    const calm = withSequence(
      withTiming(first, { ...sway, duration: swayTime(from, first) }),
      withRepeat(withTiming(-first, { ...sway, duration: SWAY_MS }), -1, true),
    );
    turn.value = glide
      ? withSequence(withTiming(from, { duration: 420, easing: Easing.out(Easing.cubic) }), withDelay(700, calm))
      : withDelay(on.value < 1 ? POWER_MS : 250, calm);
    return () => cancelAnimation(turn);
  }, [reduce, running, ready, on, turn]);

  const from = useRef(0);
  const movedAt = useRef(0);
  const releasedAt = useRef(0);
  const pan = useMemo(() => {
    const finish = (dx: number, speed: number) => {
      releasedAt.current = Date.now();
      letGo.current = clampTurn(from.current + dx * TURN_PER_POINT + Math.max(-90, Math.min(90, speed)) * 0.15);
      setHeld(false);
    };
    return PanResponder.create({
      // Only a sideways slide is taken. A touch that goes up or down still scrolls the page.
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponderCapture: (_e, g) => isTurning(g.dx, g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        cancelAnimation(turn);
        from.current = turn.value;
        setHeld(true);
      },
      onPanResponderMove: (_e, g) => {
        movedAt.current = Date.now();
        turn.value = clampTurn(from.current + g.dx * TURN_PER_POINT);
      },
      // The speed is the last one measured, so a finger that stopped before lifting has none.
      onPanResponderRelease: (_e, g) => finish(g.dx, Date.now() - movedAt.current > 80 ? 0 : g.vx * 1000 * TURN_PER_POINT),
      onPanResponderTerminate: (_e, g) => finish(g.dx, 0),
    });
  }, [turn]);

  /** The end of a slide is not a tap. */
  const slid = () => Date.now() - releasedAt.current < 300;
  const open = useCallback((lens: LensName) => { lensTap(lens); onOpenLens(lens); }, [onOpenLens]);
  const send = () => {
    if (slid()) return;
    tap();
    flash.value = withSequence(withTiming(1, { duration: 140 }), withTiming(0, { duration: 900, easing: Easing.out(Easing.quad) }));
    if (reduce) return;
    rush.value = withSequence(withTiming(0.001, { duration: 0 }), withTiming(3, { duration: RUSH_MS, easing: Easing.inOut(Easing.quad) }));
  };

  const { humanDesign: hd, numerology: num, astrology: astro } = chart;
  const facts: Record<LensName, { name: string; head: string; sub: string }> = {
    vehicle: { name: 'The Vehicle', head: hd.type, sub: `Profile ${hd.profile.match(/\d\/\d/)?.[0] ?? hd.profile}` },
    road: { name: 'The Road', head: `Life Path ${num.lifePath}`, sub: `Destiny ${num.destiny}` },
    stoplight: { name: 'The Stoplight', head: `Sun in ${astro.tropicalSun.sign}`, sub: `Moon in ${astro.tropicalMoon.sign}` },
  };
  const words = (lens: LensName, side: 'left' | 'center' | 'right') => {
    const f = facts[lens];
    const align = { textAlign: side } as const;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${f.name}: ${f.head}, ${f.sub}. Opens your ${LENS_LABEL[lens]} reading.`}
        onPress={() => open(lens)}
        style={[styles.words, side === 'center' ? null : styles.half]}
      >
        <Text style={[styles.lens, align, { color: LENS_TEXT[lens] }]}>{LENS_LABEL[lens]}</Text>
        <Text style={[styles.head, align]}>{f.head}</Text>
        <Text style={[styles.sub, align]}>{f.sub}</Text>
      </Pressable>
    );
  };
  /** The glass itself can be tapped too. The words beside it are what a screen reader reads. */
  const target = (spot: { x: number; z: number }, onPress: () => void) => {
    const side = Math.max(56, 0.9 * unit);
    const p = seen(spot.x, 0, spot.z, 0, unit);
    return { accessible: false, onPress, style: { position: 'absolute' as const, left: width / 2 + p.x - side / 2, top: ROOM.above * unit + p.y - side / 2, width: side, height: side } };
  };

  return (
    <View onLayout={(e) => { setWidth(e.nativeEvent.layout.width); checkSeen.current?.(); }}>
      {words('vehicle', 'center')}
      <View ref={stage} {...pan.panHandlers} collapsable={false} style={{ height: (ROOM.above + ROOM.below) * unit }}>
        {width > 0 ? (
          <>
            <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.middle, { top: ROOM.above * unit }]}>
              {LAYER_ORDER.map((layer) => SIDES.map((_, side) => <Rail key={`${layer}${side}`} side={side} layer={layer} unit={unit} clock={clock} />))}
              {RUN.map((lens) => <Spoke key={lens} corner={lens} unit={unit} turn={turn} />)}
              <Coin sheet={coins} unit={unit} turn={turn} />
              <Corner lens="vehicle" index={0} unit={unit} clock={clock}>
                {gems ? <Turning sheet={gems} shape={GEM} unit={unit} turn={turn} /> : null}
                <Image source={STILL.vehicle.lit} style={[StyleSheet.absoluteFill, { opacity: gems ? 0 : 1 }]} contentFit="fill" />
              </Corner>
              <Corner lens="road" index={1} unit={unit} clock={clock}>
                {pyramids ? <Turning sheet={pyramids} shape={PYRAMID} unit={unit} turn={turn} /> : null}
                <Image source={STILL.road.lit} style={[StyleSheet.absoluteFill, { opacity: pyramids ? 0 : 1 }]} contentFit="fill" />
              </Corner>
              <Corner lens="stoplight" index={2} unit={unit} clock={clock}>
                <Image source={STILL.stoplight.lit} style={StyleSheet.absoluteFill} contentFit="fill" />
              </Corner>
              {reduce ? null : RUN.map((_, side) => <Runner key={side} side={side} unit={unit} clock={clock} />)}
            </View>
            <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
              {RUN.map((lens) => <Pressable key={lens} {...target(CORNER[lens], () => { if (!slid()) open(lens); })} />)}
              <Pressable {...target(COIN, send)} accessible accessibilityRole="button" accessibilityLabel="T3D. Tap to send light around your Triad" />
            </View>
          </>
        ) : null}
      </View>
      <View style={styles.row}>
        {words('road', 'left')}
        {words('stoplight', 'right')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  words: { gap: 2, minHeight: 48 },
  half: { flex: 1 },
  row: { flexDirection: 'row', gap: 12 },
  lens: { ...labelStyle },
  head: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 22, color: colors.parchment },
  sub: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.parchmentMuted },
  middle: { position: 'absolute', left: '50%', width: 0, height: 0 },
  point: { position: 'absolute', left: 0, top: 0, width: 0, height: 0 },
  cut: { overflow: 'hidden' },
  spoke: { backgroundColor: colors.gold, opacity: 0.7 },
});
