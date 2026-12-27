import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/**
 * A short fade hung under a pinned bar, so reading text slides out of sight under it instead of being cut
 * at a hard line. Place it as the bar's last child. Decorative.
 */
export function BarFade({ color, height = 14 }: { color: string; height?: number }) {
  const id = `barfade${useId().replace(/\W/g, '')}`;
  return (
    // Hung from the bar's bottom edge. `top: '100%'` looked the same in a browser, but an iPhone measures that
    // percentage without the bar's own top padding, so the fade landed on the chips as a dark smudge.
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.fade, { height, bottom: -height }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.95} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0 },
});

/**
 * A short sideways fade at one end of a horizontal strip, so chips scrolling past the edge melt away
 * instead of being cut off at a hard line. Place it over the strip, inside a parent that holds the strip.
 */
export function EdgeFade({ color, side, width = 20 }: { color: string; side: 'left' | 'right'; width?: number }) {
  const id = `edgefade${side}${useId().replace(/\W/g, '')}`;
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[edgeStyles.edge, side === 'left' ? { left: 0 } : { right: 0 }, { width }]}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1={side === 'left' ? '0' : '1'} y1="0" x2={side === 'left' ? '1' : '0'} y2="0">
            <Stop offset="0" stopColor={color} stopOpacity={1} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const edgeStyles = StyleSheet.create({
  edge: { position: 'absolute', top: 0, bottom: 0 },
});
