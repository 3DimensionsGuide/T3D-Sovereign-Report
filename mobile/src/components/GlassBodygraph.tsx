import { useId, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { chartColors } from '@/charts/palette';
import type { BodygraphData } from '@/charts/chartTypes';
import { BodyGlass } from '@/components/OpenerArt';
import { centerOutline, GLASS_CENTERS, GLASS_VIEW, glassHeight, hangingStubs } from '@/lib/glassBody';
import { OPENER_H, OPENER_W } from '@/lib/opener';
import { colors } from '@/theme/tokens';

/**
 * The person's bodygraph in cast glass, edge to edge. Defined Centers and channels are lit; everything open stays dark.
 * Tap a Center to frame it. The names under the picture do the same for anyone who cannot see it.
 */
export function GlassBodygraph({ hd, focusId, onPick, width, label }: {
  hd: BodygraphData;
  focusId: string | null;
  onPick: (id: string) => void;
  width: number;
  label: string;
}) {
  const fade = `glass${useId().replace(/\W/g, '')}`;
  const scale = width / OPENER_W;
  const stubs = useMemo(() => (focusId ? hangingStubs(hd, focusId) : []), [hd, focusId]);
  const { top, height } = GLASS_VIEW;
  const strip = (key: string, place: { top: number } | { bottom: number }, h: number, from: number, to: number) => (
    <Svg pointerEvents="none" width={width} height={h} style={[styles.strip, place]}>
      <Defs>
        <LinearGradient id={`${fade}${key}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.obsidian} stopOpacity={from} />
          <Stop offset="1" stopColor={colors.obsidian} stopOpacity={to} />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={h} fill={`url(#${fade}${key})`} />
    </Svg>
  );
  return (
    <View>
    {/* The page is a shade lighter than the picture's black, so its edges ease into the page instead of ending on a line. */}
    {strip('u', { top: -ABOVE }, ABOVE, 0, 1)}
    {strip('d', { bottom: -BELOW }, BELOW, 1, 0)}
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={[styles.window, { width, height: glassHeight(width) }]}>
      <View pointerEvents="none" style={[styles.picture, { top: -top * scale, width, height: OPENER_H * scale }]}>
        <BodyGlass hd={hd} width={width} />
      </View>
      <Svg pointerEvents="none" width={width} height={glassHeight(width)} viewBox={`0 ${top} ${OPENER_W} ${height}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`${fade}t`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.obsidian} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.obsidian} stopOpacity={0} />
          </LinearGradient>
          <LinearGradient id={`${fade}b`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.obsidian} stopOpacity={0} />
            <Stop offset="1" stopColor={colors.obsidian} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y={top} width={OPENER_W} height="34" fill={`url(#${fade}t)`} />
        <Rect x="0" y={top + height - 40} width={OPENER_W} height="41" fill={`url(#${fade}b)`} />
        {focusId ? <Path d={centerOutline(focusId)} fill="none" stroke={colors.parchment} strokeWidth={2.4} strokeLinejoin="round" /> : null}
        {/* Each dashed line crosses over the outline, on a dark edge of its own so it is never lost in it. */}
        {stubs.map((s, i) => <Path key={`e${i}`} d={s.d} stroke={colors.obsidian} strokeWidth={6} fill="none" />)}
        {stubs.map((s, i) => (
          <Path key={i} d={s.d} stroke={s.side === 'design' ? chartColors.design : chartColors.personality} strokeWidth={2.6} strokeDasharray="5 4" fill="none" />
        ))}
      </Svg>
      {GLASS_CENTERS.map((c) => (
        <Pressable
          key={c.id}
          accessibilityElementsHidden
          importantForAccessibility="no"
          onPress={() => onPick(c.id)}
          style={[styles.spot, { left: c.x * scale - SPOT / 2, top: (c.y - top) * scale - SPOT / 2 }]}
        />
      ))}
    </View>
    </View>
  );
}

/** The clear space above and below the picture, which the soft edges fill. */
const ABOVE = 16;
const BELOW = 8;
const SPOT = 52;

const styles = StyleSheet.create({
  window: { overflow: 'hidden' },
  strip: { position: 'absolute', left: 0 },
  picture: { position: 'absolute', left: 0 },
  spot: { position: 'absolute', width: SPOT, height: SPOT },
});
