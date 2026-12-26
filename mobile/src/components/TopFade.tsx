import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, G, LinearGradient, Mask, RadialGradient, Rect, Stop } from 'react-native-svg';
import { PARALLAX, PARALLAX_LIMIT } from '@/lib/parallax';
import { colors } from '@/theme/tokens';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

export interface FadeGlow { color: string; opacity: number; cx?: number }

/** Height of the fade under the status bar, in points. */
export const TOP_FADE = 22;
/** The glow layer is this tall in Screen; the copy here must match it so the colors line up. */
const GLOW_HEIGHT = 460;

/**
 * A soft edge under the status bar. Text scrolling up used to be cut at a hard line right under the clock;
 * this lays a copy of the page's own background (obsidian plus the room's glow, drifting with the same
 * parallax) over the top few points, fading out downward, so text dissolves instead. It only appears once
 * the page has moved, so at rest the room's line art at the top is untouched. Decorative.
 */
export function TopFade({ glows, scrollY, reduce, from = 0 }: {
  glows: FadeGlow[]; scrollY: SharedValue<number>; reduce: boolean;
  /** The scroll position where the fade starts. A screen with a hero picture waits until the picture has gone by. */
  from?: number;
}) {
  const top = useSafeAreaInsets().top;
  const uid = useId().replace(/\W/g, '');
  const factor = reduce ? 0 : PARALLAX.glow;

  const shown = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (scrollY.value - from) / TOP_FADE)) }));
  // The glow behind starts at the very top of the screen and drifts up with the scroll; this strip starts
  // under the status bar, so the copy is lifted by the inset and by the same drift.
  const drift = useAnimatedProps(() => {
    const y = scrollY.value;
    const shift = y <= 0 ? 0 : -Math.min(y, PARALLAX_LIMIT) * factor;
    return { y: shift - top };
  });

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      // Placed from the top of the screen, so it has to step past the clock itself: at 0 it sat hidden behind it.
      style={[styles.strip, { top }, shown]}
    >
      <Svg width="100%" height={TOP_FADE}>
        <Defs>
          <LinearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#fff" stopOpacity={1} />
            <Stop offset="0.35" stopColor="#fff" stopOpacity={0.85} />
            <Stop offset="1" stopColor="#fff" stopOpacity={0} />
          </LinearGradient>
          <Mask id={`k${uid}`} x="0" y="0" width="100%" height={TOP_FADE} maskUnits="userSpaceOnUse">
            <Rect x="0" y="0" width="100%" height={TOP_FADE} fill={`url(#m${uid})`} />
          </Mask>
          {glows.map((g, i) => (
            <RadialGradient key={i} id={`g${uid}${i}`} cx={`${g.cx ?? 50}%`} cy="0%" rx="75%" ry="100%" fx={`${g.cx ?? 50}%`} fy="0%">
              <Stop offset="0" stopColor={g.color} stopOpacity={g.opacity} />
              <Stop offset="0.45" stopColor={g.color} stopOpacity={g.opacity * 0.45} />
              <Stop offset="1" stopColor={g.color} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>
        <G mask={`url(#k${uid})`}>
          <Rect x="0" y="0" width="100%" height={TOP_FADE} fill={colors.obsidian} />
          {glows.map((g, i) => (
            <AnimatedRect key={i} animatedProps={drift} x="0" width="100%" height={GLOW_HEIGHT} fill={`url(#g${uid}${i})`} />
          ))}
        </G>
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  strip: { position: 'absolute', left: 0, right: 0, height: TOP_FADE },
});
