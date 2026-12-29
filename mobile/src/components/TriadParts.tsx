import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { LENS_COLOR, type LensName } from '@/components/Lens';
import {
  COIN, COIN_PICTURE, coinFrame, GEM, glassFrame, growing, lay, LAYERS, lit, PYRAMID, RAIL_PICTURE, RUN, runner, seen, SPHERE, spoke,
} from '@/lib/glassTriad';
import { mixHex } from '@/lib/triadCircuit';
import { colors } from '@/theme/tokens';

/** The pieces of the glass Triad, shared by My Chart and the first launch. Each one places itself on the picture's middle. */

export const GEMS: number = require('../../assets/images/triad/gem.webp');
export const PYRAMIDS: number = require('../../assets/images/triad/pyramid.webp');
export const COINS: number = require('../../assets/images/triad/coin.webp');
export const RING_PICTURE: number = require('../../assets/images/triad/ring.webp');
/** Each piece facing the reader, dark and lit. The lit ones show whenever a sheet is not loaded. */
export const STILL = {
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
/** The round lights: the stoplight the pieces become, and the three lights of the logo. */
export const BEAD: Record<LensName, { dark: number; lit: number }> = {
  vehicle: { dark: require('../../assets/images/triad/bead-amber-dark.webp'), lit: require('../../assets/images/triad/bead-amber.webp') },
  road: { dark: require('../../assets/images/triad/bead-green-dark.webp'), lit: require('../../assets/images/triad/bead-green.webp') },
  stoplight: { dark: require('../../assets/images/triad/bead-red-dark.webp'), lit: require('../../assets/images/triad/bead-red.webp') },
};
export const SIZE = {
  vehicle: { width: GEM.width, height: GEM.height, drop: 0 },
  road: { width: PYRAMID.width, height: PYRAMID.height, drop: PYRAMID.below },
  stoplight: { width: SPHERE, height: SPHERE, drop: 0 },
} as const;
export const LAYER_ORDER = ['back', 'light', 'front'] as const;

export interface Clock {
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

/**
 * A point that pieces hang from. It has a size because an iPhone reuses old views, and React Native leaves a reused view
 * where it last was when its new box is exactly zero (left 0, top 0, no width, no height). The piece then appears in the
 * wrong corner, or off the screen.
 */
export const POINT = { width: 1, height: 1 } as const;

/** Something this size, in points, standing on the middle of the picture. A transform moves it from there. */
export const placed = (width: number, height: number) => ({ position: 'absolute' as const, left: -width / 2, top: -height / 2, width, height });

/** One picture cut from a sheet. `over` is the next one, laid on top as the object moves between the two. */
export function Cut({ sheet, coin = false, over = false, width, height, columns, rows, step = 3, turn }: {
  sheet: ImageRef; coin?: boolean; over?: boolean; width: number; height: number; columns: number; rows: number;
  /** Degrees from one picture of the glass to the next. */
  step?: number;
  turn: SharedValue<number>;
}) {
  const place = useAnimatedStyle(() => {
    const f = coin ? coinFrame(turn.value) : glassFrame(turn.value, step);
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
export function Turning({ sheet, shape, unit, turn }: { sheet: ImageRef; shape: typeof GEM | typeof PYRAMID; unit: number; turn: SharedValue<number> }) {
  const size = { sheet, turn, width: shape.width * unit, height: shape.height * unit, columns: shape.columns, rows: shape.rows };
  return (<><Cut {...size} /><Cut {...size} over /></>);
}

/** A pool of light, brightest in the middle. */
export function Pool({ color, size, core = false }: { color: string; size: number; core?: boolean }) {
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
export function Rail({ side, layer, unit, turn, on, grow }: {
  side: number; layer: keyof typeof LAYERS; unit: number; turn: SharedValue<number>;
  /** 0 while the lights are off, 1 when they are on. */
  on: SharedValue<number>;
  /** How much of the side is there, from its first corner. All of it when left out. */
  grow?: SharedValue<number>;
}) {
  const width = RAIL_PICTURE.width * unit;
  const height = RAIL_PICTURE.height * unit;
  const flip = LAYERS[layer].flip ? -1 : 1;
  const place = useAnimatedStyle(() => {
    const g = grow ? grow.value : 1;
    const p = growing(lay(side, layer, turn.value, unit), g, unit);
    const power = lit(3, on.value);
    return {
      opacity: g < 0.02 ? 0 : layer === 'light' ? 0.12 + 0.88 * power : 0.55 + 0.45 * power,
      transform: [{ translateX: p.x }, { translateY: p.y }, { rotate: `${p.angle}deg` }, { scaleX: p.stretch }, { scaleY: flip }],
    };
  });
  return (
    <Animated.View style={[placed(width, height), place]}>
      <Image source={layer === 'light' ? LIGHT[side] : ROD[side]} style={StyleSheet.absoluteFill} contentFit="fill" />
    </Animated.View>
  );
}

export function Spoke({ corner, unit, turn }: { corner: LensName; unit: number; turn: SharedValue<number> }) {
  const place = useAnimatedStyle(() => {
    const p = spoke(corner, turn.value, unit);
    return { transform: [{ translateX: p.x }, { translateY: p.y }, { rotate: `${p.angle}deg` }, { scaleX: p.length / unit }] };
  });
  return <Animated.View style={[placed(unit, 1.25), styles.spoke, place]} />;
}

export function Coin({ sheet, unit, turn }: { sheet: ImageRef | null; unit: number; turn: SharedValue<number> }) {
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
export function Runner({ side, unit, turn, on, lap, rush }: { side: number; unit: number } & Omit<Clock, 'flash'>) {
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

const styles = StyleSheet.create({
  cut: { overflow: 'hidden' },
  spoke: { backgroundColor: colors.gold, opacity: 0.7 },
});
