import { useEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withRepeat, withSequence, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { LAMP_DARK, LAMP_LIT } from '@/components/LampArt';
import { LENS_COLOR, type LensName } from '@/components/Lens';
import { Coin, COINS, Cut, GEMS, LAYER_ORDER, placed, Pool, PYRAMIDS, Rail, RING_PICTURE, Runner, SIZE, Spoke, STILL, Turning } from '@/components/TriadParts';
import { answer, CORNER, GEM, LAP_MS, PYRAMID, RING, RUN, RUSH_MS, seen, SIDES } from '@/lib/glassTriad';
import { lensTap, select } from '@/lib/haptics';
import {
  BEAD_PICTURE, BEAD_RADIUS, detail, hitAt, isBehind, lampGlass, LIGHT_OF, LINE, LINE_MS, LOCK_MS, pose, ROW, ROW_GAP, setting, stoplight, type Pose,
} from '@/lib/introTriad';
import { EASE } from '@/lib/motion';
import { heroSize } from '@/lib/signalHero';
import type { LampState } from '@/lib/triadTypes';
import { useSheet } from '@/lib/useSheet';
import { colors, fonts, space } from '@/theme/tokens';

const DARK_GEMS: number = require('../../../assets/images/triad/gem-dark-turning.webp');
const DARK_PYRAMIDS: number = require('../../../assets/images/triad/pyramid-dark-turning.webp');
const BEAD: Record<LensName, { dark: number; lit: number }> = {
  vehicle: { dark: require('../../../assets/images/triad/bead-amber-dark.webp'), lit: require('../../../assets/images/triad/bead-amber.webp') },
  road: { dark: require('../../../assets/images/triad/bead-green-dark.webp'), lit: require('../../../assets/images/triad/bead-green.webp') },
  stoplight: { dark: require('../../../assets/images/triad/bead-red-dark.webp'), lit: require('../../../assets/images/triad/bead-red.webp') },
};
/** The dark pieces turn in wider steps: they are only seen while they circle. */
const DARK_GEM = { ...GEM, columns: 5, rows: 3, step: 6 } as const;
const DARK_PYRAMID = { ...PYRAMID, columns: 5, rows: 3, step: 6 } as const;
/** It sways a little while the person reads "this is your Triad". */
const SWAY = 14;

interface Props {
  /** Where its middle stands, from the top of the screen. */
  centerY: number;
  unit: number;
  width: number;
  /** Unpack the pictures. Asked for a step early, so they are ready when the pieces appear. */
  prepare: boolean;
  /** The details are on their way: the pieces come out of them and circle. */
  active: boolean;
  /** Name, date, and time and place, one line each. */
  details: readonly [string, string, string];
  /** The chart is here: the pieces lock into the Triad. */
  ready: boolean;
  /** Called once, when everything is in place. */
  onSet: () => void;
  /** The Triad is what the person is looking at, with nothing over it. */
  resting: boolean;
  /** "See my day": the pieces stand in a line and today's light opens. */
  leaving: boolean;
  /** Today's signal, or null when it is not known yet. */
  signal: LampState | null;
  reduce: boolean;
}

interface Clocks { t: SharedValue<number>; lock: SharedValue<number>; line: SharedValue<number>; turn: SharedValue<number>; lap: SharedValue<number> }

/** One line of the details, rising in and then drawing in to a point. */
function Detail({ text, row, t, width }: { text: string; row: number; t: SharedValue<number>; width: number }) {
  const style = useAnimatedStyle(() => {
    const { rise, gather } = detail(row, t.value);
    return {
      opacity: rise * (1 - gather),
      transform: [{ translateY: 18 * (1 - rise) }, { scaleX: 1 - 0.9 * gather }, { scaleY: 1 - 0.5 * gather }],
    };
  });
  // The box carries the width: the middle it stands on has none of its own.
  return (
    <Animated.View style={[styles.line, { width: width - space.lg * 2, left: -width / 2 + space.lg, top: (row - 1) * ROW_GAP - 18 }, style]}>
      <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} style={styles.detail}>{text}</Text>
    </Animated.View>
  );
}

/** A piece of glass on its way: out of the details, round the coin, into its corner, and at the end into the stoplight. */
function Piece({ lens, at, unit, clocks, dark, light }: {
  lens: LensName; at: SharedValue<Pose>; unit: number; clocks: Clocks; dark: ReactNode; light: ReactNode;
}) {
  const { turn, lock, lap } = clocks;
  const size = SIZE[lens];
  const pool = 1.7 * unit;
  const place = useAnimatedStyle(() => {
    const p = at.value;
    const q = seen(p.x, p.y, p.z, turn.value, unit);
    return { opacity: p.opacity, transform: [{ translateX: q.x }, { translateY: q.y }, { scale: Math.max(0.001, q.scale * p.scale) }] };
  });
  const glow = useAnimatedStyle(() => ({ opacity: Math.min(1, at.value.glow + (lock.value * 1000 >= LOCK_MS ? 0.4 * answer(RUN.indexOf(lens), lap.value) : 0)) }));
  const unlit = useAnimatedStyle(() => ({ opacity: at.value.on >= 1 ? 0 : 1 }));
  const lit = useAnimatedStyle(() => ({ opacity: at.value.on }));
  return (
    <Animated.View style={[styles.point, place]}>
      <Animated.View style={[placed(pool, pool), glow]}><Pool color={LENS_COLOR[lens]} size={pool} /></Animated.View>
      <View style={[placed(size.width * unit, size.height * unit), { marginTop: size.drop * unit }]}>
        <Animated.View style={[StyleSheet.absoluteFill, unlit]}>{dark}</Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, lit]}>{light}</Animated.View>
      </View>
    </Animated.View>
  );
}

/** The gem and the pyramid turn as they go, dark and lit together. Without their sheets they simply do not turn. */
function TurningPiece({ lens, at, unit, clocks, lit, dark }: { lens: 'vehicle' | 'road'; at: SharedValue<Pose>; unit: number; clocks: Clocks; lit: ImageRef | null; dark: ImageRef | null }) {
  const { turn } = clocks;
  const spin = useDerivedValue(() => at.value.spin + turn.value);
  const shape = lens === 'vehicle' ? GEM : PYRAMID;
  const darkShape = lens === 'vehicle' ? DARK_GEM : DARK_PYRAMID;
  const size = { width: shape.width * unit, height: shape.height * unit, columns: darkShape.columns, rows: darkShape.rows, step: darkShape.step };
  return (
    <Piece
      lens={lens} at={at} unit={unit} clocks={clocks}
      dark={dark ? <><Cut {...size} sheet={dark} turn={spin} /><Cut {...size} sheet={dark} turn={spin} over /></> : <Still source={STILL[lens].dark} />}
      light={lit ? <Turning sheet={lit} shape={shape} unit={unit} turn={spin} /> : <Still source={STILL[lens].lit} />}
    />
  );
}

function Still({ source }: { source: number }) {
  return <Image source={source} style={StyleSheet.absoluteFill} contentFit="fill" />;
}

/** A corner's gold ring, which closes round the glass and settles. */
function Ring({ lens, unit, clocks }: { lens: LensName; unit: number; clocks: Clocks }) {
  const { t, lock, turn } = clocks;
  const { x, z } = CORNER[lens];
  const place = useAnimatedStyle(() => {
    const p = seen(x, 0, z, turn.value, unit);
    const s = setting(t.value, lock.value, 0).rings;
    return {
      opacity: Math.min(1, Math.max(0, s * 2)),
      transform: [{ translateX: p.x }, { translateY: p.y }, { scaleX: (1.7 - 0.7 * s) * p.scale * Math.cos((turn.value * Math.PI) / 180) }, { scaleY: (1.7 - 0.7 * s) * p.scale }],
    };
  });
  return <Animated.View style={[placed(RING * unit, RING * unit), place]}><Still source={RING_PICTURE} /></Animated.View>;
}

/** One light of the stoplight. Today's stays lit and comes nearer; the other two go out. */
function Bead({ lens, chosen, known, unit, line, glassY, radius }: {
  lens: LensName; chosen: LensName; known: boolean; unit: number; line: SharedValue<number>; glassY: number; radius: number;
}) {
  const own = lens === chosen;
  const size = BEAD_RADIUS * BEAD_PICTURE * unit;
  const fromY = -(LINE[chosen] - 0.02) * unit;
  const away = -(LINE[lens] - LINE[chosen]) * unit;
  const place = useAnimatedStyle(() => {
    const s = stoplight(line.value);
    const k = Math.pow(radius / (BEAD_RADIUS * unit), s.near);
    return { opacity: s.beads * (own ? s.own : s.others), transform: [{ translateY: fromY + (glassY - fromY) * s.near + away * k }, { scale: k }] };
  });
  const lit = useAnimatedStyle(() => ({ opacity: own && known ? 1 : stoplight(line.value).othersLit }));
  return (
    <Animated.View style={[placed(size, size), place]}>
      <Still source={BEAD[lens].dark} />
      <Animated.View style={[StyleSheet.absoluteFill, lit]}><Still source={BEAD[lens].lit} /></Animated.View>
    </Animated.View>
  );
}

/** Today's lamp opening out of the light: its glass first, then the housing round it, exactly where Today has them. */
function OpeningLamp({ state, chosen, unit, line, width, centerY }: { state: LampState | null; chosen: LensName; unit: number; line: SharedValue<number>; width: number; centerY: number }) {
  const picture = state ? LAMP_LIT[state] : LAMP_DARK.slow;
  const { y, radius } = lampGlass(state ?? 'slow', width);
  const { artHeight } = heroSize(width);
  const fromY = centerY - (LINE[chosen] - 0.02) * unit;
  const glass = useAnimatedStyle(() => {
    const s = stoplight(line.value);
    return { opacity: s.lamp, transform: [{ translateY: (fromY - y) * (1 - s.near) }, { scale: Math.pow((BEAD_RADIUS * unit) / radius, 1 - s.near) }] };
  });
  const room = useAnimatedStyle(() => ({ opacity: stoplight(line.value).room }));
  return (
    <>
      <Animated.View style={[styles.glass, { left: width / 2 - radius, top: y - radius, width: radius * 2, height: radius * 2, borderRadius: radius }, glass]}>
        <Image source={picture} style={{ position: 'absolute', left: radius - width / 2, top: radius - y, width, height: artHeight }} contentFit="fill" />
      </Animated.View>
      <Animated.View style={[styles.room, { width, height: artHeight }, room]}><Still source={picture} /></Animated.View>
    </>
  );
}

/**
 * The person's details become their Triad. See lib/introTriad for the order things happen in. Decorative for a screen
 * reader: every step of it is also said in words. With Reduce Motion the Triad stands still and its lights fade on.
 */
export function IntroTriad({ centerY, unit, width, prepare, active, details, ready, onSet, resting, leaving, signal, reduce }: Props) {
  const t = useSharedValue(0);
  const lock = useSharedValue(0);
  const line = useSharedValue(0);
  const turn = useSharedValue(0);
  const spin = useSharedValue(0);
  const lap = useSharedValue(0);
  const rush = useSharedValue(0);
  const shown = useSharedValue(0);
  const top = useSharedValue(centerY);
  const clocks: Clocks = { t, lock, line, turn, lap };

  const wanted = prepare || active;
  const gems = useSheet(GEMS, wanted);
  const pyramids = useSheet(PYRAMIDS, wanted);
  const coins = useSheet(COINS, wanted);
  const darkGems = useSheet(DARK_GEMS, wanted);
  const darkPyramids = useSheet(DARK_PYRAMIDS, wanted);

  useEffect(() => { top.value = withTiming(centerY, { duration: reduce ? 0 : 500, easing: EASE }); }, [centerY, reduce, top]);

  // The details go in, and the pieces circle until the chart is here.
  useEffect(() => {
    if (!active) {
      for (const v of [t, lock, line, spin, turn, lap]) { cancelAnimation(v); v.value = 0; }
      shown.value = 0;
      return undefined;
    }
    shown.value = withTiming(1, { duration: reduce ? 300 : 0 });
    if (reduce) { t.value = 100; return undefined; }
    t.value = 0;
    t.value = withTiming(600, { duration: 600_000, easing: Easing.linear });
    spin.value = 180;
    spin.value = withRepeat(withTiming(540, { duration: 2900, easing: Easing.linear }), -1, false);
    return undefined;
  }, [active, reduce, t, lock, line, spin, turn, lap, shown]);

  const told = useRef(onSet);
  told.current = onSet;
  // The chart is here.
  useEffect(() => {
    if (!active || !ready) return undefined;
    if (reduce) {
      lock.value = withTiming(LOCK_MS / 1000, { duration: 500 });
      const timer = setTimeout(() => told.current(), 1200);
      return () => clearTimeout(timer);
    }
    lock.value = withTiming(LOCK_MS / 1000, { duration: LOCK_MS, easing: Easing.linear });
    // The coin carries on for at least half a turn and stops with its face to the reader. Both faces are the same.
    cancelAnimation(spin);
    spin.value = withTiming(Math.ceil((spin.value + 150) / 180) * 180, { duration: 1500, easing: Easing.out(Easing.cubic) });
    rush.value = withDelay(1150, withSequence(withTiming(0.001, { duration: 0 }), withTiming(3, { duration: RUSH_MS, easing: Easing.inOut(Easing.quad) })));
    const timers = [
      ...(['road', 'vehicle', 'stoplight'] as const).map((lens) => setTimeout(() => lensTap(lens), hitAt(ROW[lens]) * 1000)),
      setTimeout(() => { cancelAnimation(t); told.current(); }, LOCK_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [active, ready, reduce, lock, spin, rush, t]);

  // While it is being looked at it sways, and light runs round it.
  const alive = resting && !leaving && !reduce;
  useEffect(() => {
    if (!alive) return undefined;
    const calm = { easing: Easing.inOut(Easing.sin) };
    turn.value = withDelay(500, withSequence(withTiming(SWAY, { ...calm, duration: 2400 }), withRepeat(withTiming(-SWAY, { ...calm, duration: 4800 }), -1, true)));
    lap.value = withRepeat(withTiming(lap.value + 3, { duration: LAP_MS, easing: Easing.linear }), -1, false);
    return () => { cancelAnimation(turn); cancelAnimation(lap); };
  }, [alive, turn, lap]);

  useEffect(() => {
    if (!leaving || reduce) return undefined;
    turn.value = withTiming(0, { duration: 260, easing: EASE });
    line.value = withTiming(LINE_MS / 1000, { duration: LINE_MS, easing: Easing.linear });
    const timer = setTimeout(select, 700);
    return () => clearTimeout(timer);
  }, [leaving, reduce, turn, line]);

  const vehicle = useDerivedValue(() => pose('vehicle', 0, t.value, lock.value, line.value, unit));
  const road = useDerivedValue(() => pose('road', 1, t.value, lock.value, line.value, unit));
  const light = useDerivedValue(() => pose('stoplight', 2, t.value, lock.value, line.value, unit));
  const coinTurn = useDerivedValue(() => spin.value + turn.value);
  const power = useDerivedValue(() => Math.min(1, Math.max(0, (lock.value - 0.55) / 0.6)));
  const rails = useDerivedValue(() => setting(t.value, lock.value, 0).rails);

  const stage = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateY: top.value }] }));
  const gold = useAnimatedStyle(() => ({ opacity: setting(t.value, lock.value, line.value).gold }));
  const spokes = useAnimatedStyle(() => ({ opacity: setting(t.value, lock.value, 0).spokes }));
  const coin = useAnimatedStyle(() => {
    const s = setting(t.value, lock.value, 0).coin;
    return { opacity: Math.min(1, s * 1.5), transform: [{ scale: Math.max(0.001, s) }] };
  });
  // The coin a second time, over the glass, only while a piece is passing behind it.
  const over = useAnimatedStyle(() => {
    const s = setting(t.value, lock.value, line.value);
    const behind = line.value === 0 && (isBehind(vehicle.value) || isBehind(road.value) || isBehind(light.value));
    return { opacity: behind ? Math.min(1, s.coin * 1.5) : 0, transform: [{ scale: Math.max(0.001, s.coin) }] };
  });
  const lights = useAnimatedStyle(() => ({ opacity: line.value > 0 ? 0 : 1 }));

  if (!active) return null;
  const chosen = signal ? LIGHT_OF[signal] : 'vehicle';
  const lamp = lampGlass(signal ?? 'slow', width);
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.middle, stage]}>
        <Animated.View style={[styles.point, gold]}>
          {LAYER_ORDER.map((layer) => SIDES.map((_, side) => <Rail key={`${layer}${side}`} side={side} layer={layer} unit={unit} turn={turn} on={power} grow={rails} />))}
          <Animated.View style={[styles.point, spokes]}>{RUN.map((lens) => <Spoke key={lens} corner={lens} unit={unit} turn={turn} />)}</Animated.View>
          <Animated.View style={[styles.point, coin]}><Coin sheet={coins} unit={unit} turn={coinTurn} /></Animated.View>
          {RUN.map((lens) => <Ring key={lens} lens={lens} unit={unit} clocks={clocks} />)}
        </Animated.View>
        <TurningPiece lens="vehicle" at={vehicle} unit={unit} clocks={clocks} lit={gems} dark={darkGems} />
        <TurningPiece lens="road" at={road} unit={unit} clocks={clocks} lit={pyramids} dark={darkPyramids} />
        <Piece lens="stoplight" at={light} unit={unit} clocks={clocks} dark={<Still source={STILL.stoplight.dark} />} light={<Still source={STILL.stoplight.lit} />} />
        <Animated.View style={[styles.point, over]}><Coin sheet={coins} unit={unit} turn={coinTurn} /></Animated.View>
        {reduce ? null : (
          <Animated.View style={[styles.point, lights]}>
            {RUN.map((_, side) => <Runner key={side} side={side} unit={unit} turn={turn} on={power} lap={lap} rush={rush} />)}
          </Animated.View>
        )}
        {reduce ? null : details.map((text, row) => <Detail key={row} text={text} row={row} t={t} width={width} />)}
        {leaving && !reduce
          ? (['stoplight', 'vehicle', 'road'] as const).map((lens) => (
            <Bead key={lens} lens={lens} chosen={chosen} known={signal !== null} unit={unit} line={line} glassY={lamp.y - centerY} radius={lamp.radius} />
          ))
          : null}
      </Animated.View>
      {leaving && !reduce ? <OpeningLamp state={signal} chosen={chosen} unit={unit} line={line} width={width} centerY={centerY} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { position: 'absolute', left: '50%', top: 0, width: 0, height: 0 },
  point: { position: 'absolute', left: 0, top: 0, width: 0, height: 0 },
  line: { position: 'absolute' },
  detail: { textAlign: 'center', fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 36, color: colors.parchment },
  glass: { position: 'absolute', overflow: 'hidden' },
  room: { position: 'absolute', left: 0, top: 0 },
});
