import { memo, useEffect, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { CURVED_CHANNELS, GATE_ANCHORS } from '@/charts/bodygraphLayout';
import type { BodygraphData } from '@/charts/chartTypes';
import type { LensName } from '@/components/Lens';
import { DURATION, EASE, useReduceMotion } from '@/lib/motion';
import { channelPath, LIGHT_ORDER, LIT_CENTER, OPENER_H, OPENER_W } from '@/lib/opener';
import { useChartData } from '@/lib/useChartData';
import { useT3DStore } from '@/store/useT3DStore';

const BODY = require('../../assets/images/openers/body.webp');
const LIT: Record<string, number> = {
  root: require('../../assets/images/openers/lit-root.webp'),
  sacral: require('../../assets/images/openers/lit-sacral.webp'),
  spleen: require('../../assets/images/openers/lit-spleen.webp'),
  solar_plexus: require('../../assets/images/openers/lit-solar_plexus.webp'),
  heart: require('../../assets/images/openers/lit-heart.webp'),
  g_center: require('../../assets/images/openers/lit-g_center.webp'),
  throat: require('../../assets/images/openers/lit-throat.webp'),
  ajna: require('../../assets/images/openers/lit-ajna.webp'),
  head: require('../../assets/images/openers/lit-head.webp'),
};
const NUMERAL: Record<number, number> = {
  1: require('../../assets/images/openers/n1.webp'),
  2: require('../../assets/images/openers/n2.webp'),
  3: require('../../assets/images/openers/n3.webp'),
  4: require('../../assets/images/openers/n4.webp'),
  5: require('../../assets/images/openers/n5.webp'),
  6: require('../../assets/images/openers/n6.webp'),
  7: require('../../assets/images/openers/n7.webp'),
  8: require('../../assets/images/openers/n8.webp'),
  9: require('../../assets/images/openers/n9.webp'),
  11: require('../../assets/images/openers/n11.webp'),
  22: require('../../assets/images/openers/n22.webp'),
  33: require('../../assets/images/openers/n33.webp'),
};
const SIGN: Record<string, number> = {
  Aries: require('../../assets/images/openers/aries.webp'),
  Taurus: require('../../assets/images/openers/taurus.webp'),
  Gemini: require('../../assets/images/openers/gemini.webp'),
  Cancer: require('../../assets/images/openers/cancer.webp'),
  Leo: require('../../assets/images/openers/leo.webp'),
  Virgo: require('../../assets/images/openers/virgo.webp'),
  Libra: require('../../assets/images/openers/libra.webp'),
  Scorpio: require('../../assets/images/openers/scorpio.webp'),
  Sagittarius: require('../../assets/images/openers/sagittarius.webp'),
  Capricorn: require('../../assets/images/openers/capricorn.webp'),
  Aquarius: require('../../assets/images/openers/aquarius.webp'),
  Pisces: require('../../assets/images/openers/pisces.webp'),
};

const GLOW = '#F0A62E';
const CORE = '#FFC76E';
/** The light around a channel, built from many faint widths so it fades smoothly instead of showing rings. */
const HALO = [22, 19.5, 17, 14.5, 12.5, 10.5, 8.5, 7, 5.5] as const;
/** The whole bodygraph takes this long to light, from the root up to the head. */
const LIGHT_MS = 1300;

/** One defined center: its own picture, laid over the dark glass, coming on at its turn. */
function LitCenter({ id, turn, scale, light }: { id: string; turn: number; scale: number; light: SharedValue<number> }) {
  const [x, y, w, h] = LIT_CENTER[id]!;
  const start = turn * 0.075;
  const on = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (light.value - start) / 0.34)) }));
  return (
    <Animated.View style={[styles.at, { left: x * scale, top: y * scale, width: w * scale, height: h * scale }, on]}>
      <Image source={LIT[id]} style={StyleSheet.absoluteFill} contentFit="fill" />
    </Animated.View>
  );
}

/**
 * One bodygraph in glass: defined centers and channels in lit amber, everything open left as dark glass. It lights from
 * the root up when it appears and whenever a different bodygraph takes its place.
 */
export const BodyGlass = memo(function BodyGlass({ hd, width, still = false }: { hd: BodygraphData | undefined; width: number; still?: boolean }) {
  const calm = useReduceMotion();
  const reduce = calm || still;
  const scale = width / OPENER_W;
  const light = useSharedValue(still ? 1 : 0);
  // What is lit, as one word: a refreshed copy of the same chart does not play the light again.
  const which = hd ? [...hd.definedCenters, ...hd.channels.map((c) => c.gates.join('-'))].join(' ') : null;
  useEffect(() => {
    if (which === null) { light.value = 0; return; }
    if (reduce) { light.value = 1; return; }
    light.value = 0;
    light.value = withDelay(200, withTiming(1, { duration: LIGHT_MS }));
  }, [which, reduce, light]);
  const wires = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (light.value - 0.35) / 0.5)) }));
  const paths = useMemo(() => (hd?.channels ?? []).map((c) => channelPath(c.gates, GATE_ANCHORS, CURVED_CHANNELS)).filter(Boolean), [hd]);
  const lit = LIGHT_ORDER.filter((id) => hd?.definedCenters.includes(id));
  return (
    <>
      <Image source={BODY} style={StyleSheet.absoluteFill} contentFit="fill" />
      {paths.length ? (
        <Animated.View style={[StyleSheet.absoluteFill, wires]}>
          <Svg width="100%" height="100%" viewBox={`0 0 ${OPENER_W} ${OPENER_H}`}>
            {HALO.map((w) => paths.map((d) => (
              <Path key={`${w}${d}`} d={d} fill="none" stroke={GLOW} strokeOpacity={0.055} strokeWidth={w} strokeLinecap="round" />
            )))}
            {paths.map((d) => <Path key={`c${d}`} d={d} fill="none" stroke={CORE} strokeWidth={3.8} strokeLinecap="round" />)}
          </Svg>
        </Animated.View>
      ) : null}
      {lit.map((id) => <LitCenter key={id} id={id} turn={LIGHT_ORDER.indexOf(id)} scale={scale} light={light} />)}
    </>
  );
});

/** The bodygraph of the person using the app. */
const Body = memo(function Body({ width, still = false }: { width: number; still?: boolean }) {
  const leadId = useT3DStore((s) => s.chart?.leadId);
  return <BodyGlass hd={useChartData(leadId).data?.humanDesign} width={width} still={still} />;
});

/** One lens's picture. All three stay drawn, so switching only fades one over another and never waits. */
function Plate({ shown, children }: { shown: boolean; children: ReactNode }) {
  const reduce = useReduceMotion();
  const on = useSharedValue(shown ? 1 : 0);
  useEffect(() => {
    on.value = reduce ? (shown ? 1 : 0) : withTiming(shown ? 1 : 0, { duration: DURATION.move, easing: EASE });
  }, [shown, reduce, on]);
  const style = useAnimatedStyle(() => ({ opacity: on.value }));
  return <Animated.View style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}

/**
 * The cast glass behind the top of Readings: your bodygraph in amber, your Life Path in emerald or your Sun sign
 * in ruby. Decorative: the words under it say everything the picture says.
 */
export const OpenerArt = memo(function OpenerArt({ lens, width, lift }: { lens: LensName; width: number; lift: number }) {
  const lifePath = useT3DStore((s) => s.chart?.numerology.lifePath);
  const sign = useT3DStore((s) => s.chart?.astrology.tropicalSun.sign);
  // The other two pictures load a moment after the first, so opening the tab never waits for all three.
  const [all, setAll] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setAll(true), 500);
    return () => clearTimeout(t);
  }, []);
  const numeral = lifePath === undefined ? undefined : NUMERAL[lifePath];
  const glyph = sign === undefined ? undefined : SIGN[sign];
  return (
    <View
      style={{ height: (OPENER_H * width) / OPENER_W, marginTop: -lift }}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {all || lens === 'vehicle' ? <Plate shown={lens === 'vehicle'}><Body width={width} /></Plate> : null}
      {numeral && (all || lens === 'road') ? <Plate shown={lens === 'road'}><Image source={numeral} style={StyleSheet.absoluteFill} contentFit="fill" /></Plate> : null}
      {glyph && (all || lens === 'stoplight') ? <Plate shown={lens === 'stoplight'}><Image source={glyph} style={StyleSheet.absoluteFill} contentFit="fill" /></Plate> : null}
    </View>
  );
});

/** The part of each picture that holds the glass, in the picture's own points: how wide, how tall, and its middle. */
const GLASS = { width: 262, height: 390, middle: 250 } as const;

/**
 * One lens's glass in a small window, for cards and share pictures: the person's own bodygraph, Life Path or Sun sign,
 * whole and centered. It does not move.
 */
export const LensTile = memo(function LensTile({ lens, width, height, square = false, room = 0, glass }: {
  lens: LensName; width: number; height: number; square?: boolean;
  /** Clear space kept round the glass, for a small tile. */
  room?: number;
  /** Another number or sign than the person's own, when that is what the words beside it are about. */
  glass?: number | string | null;
}) {
  const ownPath = useT3DStore((s) => s.chart?.numerology.lifePath);
  const ownSign = useT3DStore((s) => s.chart?.astrology.tropicalSun.sign);
  const lifePath = typeof glass === 'number' ? glass : ownPath;
  const sign = typeof glass === 'string' ? glass : ownSign;
  const fit = Math.min((width - room * 2) / GLASS.width, (height - room * 2) / GLASS.height);
  const scale = Math.max(fit, width / OPENER_W, height / OPENER_H);
  const w = OPENER_W * scale;
  const h = OPENER_H * scale;
  const top = Math.min(0, Math.max(height - h, height / 2 - GLASS.middle * scale));
  const source = lens === 'road' ? (lifePath === undefined ? undefined : NUMERAL[lifePath]) : sign === undefined ? undefined : SIGN[sign];
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.tile, !square && styles.tileRound, { width, height }]}>
      <View style={[styles.at, { left: (width - w) / 2, top, width: w, height: h }]}>
        {lens === 'vehicle' ? <Body width={w} still /> : source ? <Image source={source} style={StyleSheet.absoluteFill} contentFit="fill" /> : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  tile: { overflow: 'hidden' },
  tileRound: { borderRadius: 20 },
  at: { position: 'absolute' },
});
