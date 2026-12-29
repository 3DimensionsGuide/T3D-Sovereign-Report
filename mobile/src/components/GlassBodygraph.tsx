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
  return (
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
        {/* The page is black above and below, so the picture melts into it. */}
        <Rect x="0" y={top} width={OPENER_W} height="34" fill={`url(#${fade}t)`} />
        <Rect x="0" y={top + height - 40} width={OPENER_W} height="41" fill={`url(#${fade}b)`} />
        {stubs.map((s, i) => (
          <Path key={i} d={s.d} stroke={s.side === 'design' ? chartColors.design : chartColors.personality} strokeWidth={2.6} strokeDasharray="5 4" fill="none" />
        ))}
        {focusId ? <Path d={centerOutline(focusId)} fill="none" stroke={colors.parchment} strokeWidth={2.4} strokeLinejoin="round" /> : null}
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
  );
}

const SPOT = 52;

const styles = StyleSheet.create({
  window: { overflow: 'hidden' },
  picture: { position: 'absolute', left: 0 },
  spot: { position: 'absolute', width: SPOT, height: SPOT },
});
