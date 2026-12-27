import type { ReactNode } from 'react';
import { colors } from '@/theme/tokens';
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

interface Props extends Omit<ViewProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Overrides the accent color; otherwise the style's borderLeftColor is used. */
  accent?: string;
  children?: ReactNode;
}

const BAR = 4;

/**
 * A rounded card with a colored bar down its left edge.
 *
 * A thick colored left border on a rounded box curves into a crescent at the
 * top and bottom corners, and a strip clipped by those corners still bends with them.
 * So the bar stops short of the corners: a straight, round-ended bar inset by the
 * card's corner radius. Pass the same style you would have given a View with
 * `borderLeftWidth: 4` and a `borderLeftColor`.
 */
export function AccentView({ style, accent, children, ...rest }: Props) {
  const flat = StyleSheet.flatten(style) ?? {};
  const { borderLeftColor, borderLeftWidth: _w, padding, paddingLeft, paddingHorizontal, ...others } = flat;
  const color = accent ?? (borderLeftColor as string | undefined) ?? colors.parchment;
  const baseLeft = paddingLeft ?? paddingHorizontal ?? padding ?? 0;
  const left = (typeof baseLeft === 'number' ? baseLeft : 0) + BAR;
  const corner = typeof flat.borderRadius === 'number' ? flat.borderRadius : 0;
  return (
    <View
      {...rest}
      style={[others, padding !== undefined && { padding }, paddingHorizontal !== undefined && { paddingHorizontal }, { paddingLeft: left, overflow: 'hidden' }]}
    >
      <View pointerEvents="none" style={[styles.bar, { backgroundColor: color, top: corner, bottom: corner }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: BAR, borderTopRightRadius: BAR / 2, borderBottomRightRadius: BAR / 2 },
});
