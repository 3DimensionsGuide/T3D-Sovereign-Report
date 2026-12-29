import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { PanResponder, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { LENS_COLOR, LENS_LABEL, LENS_TEXT, type LensName } from '@/components/Lens';
import { Pressable } from '@/components/Pressable';
import { Coin, COINS, GEMS, LAYER_ORDER, placed, Pool, PYRAMIDS, Rail, RING_PICTURE, Runner, SIZE, Spoke, STILL, Turning, type Clock } from '@/components/TriadParts';
import type { ChartResult } from '@/lib/api';
import {
  answer, clampTurn, COIN, CORNER, GEM, lit, LAP_MS, PYRAMID, RING, ROOM, RUN, RUSH_MS, seen, SIDES, SWAY, SWAY_MS, swayTime, TURN_PER_POINT, unitOf,
} from '@/lib/glassTriad';
import { lensTap, tap } from '@/lib/haptics';
import { useReduceMotion } from '@/lib/motion';
import { isTurning } from '@/lib/star';
import { useSheet } from '@/lib/useSheet';
import { colors, fonts, labelStyle } from '@/theme/tokens';

const POWER_MS = 1500;
/** The pictures stay this long after the page is left, so nothing jumps while the next one fades in. */
const LINGER_MS = 450;

/** The lights come on one by one the first time the Triad is seen after the app opens. */
let arrived = false;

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
              {LAYER_ORDER.map((layer) => SIDES.map((_, side) => <Rail key={`${layer}${side}`} side={side} layer={layer} unit={unit} turn={turn} on={on} />))}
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
              {reduce ? null : RUN.map((_, side) => <Runner key={side} side={side} unit={unit} turn={turn} on={on} lap={lap} rush={rush} />)}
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
});
