import type { ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';

export type MarkName = 'next' | 'back' | 'close' | 'check' | 'on' | 'off';

const PATHS: Partial<Record<MarkName, string>> = {
  next: 'M6 3 L11 8 L6 13',
  back: 'M10 3 L5 8 L10 13',
  close: 'M3.75 3.75 L12.25 12.25 M12.25 3.75 L3.75 12.25',
  check: 'M2.75 8.5 L6.4 12.1 L13.25 4.5',
};

/**
 * The small marks beside words: go on, go back, close, done, chosen and not chosen. Drawn in one line weight, so they
 * look the same on every phone and never change shape with the typeface. It takes a text style, and sits and grows as
 * a letter of that size would. Decorative: the control it belongs to carries the words for VoiceOver.
 */
export function Mark({ name, style, maxScale = 2 }: { name: MarkName; style?: StyleProp<TextStyle>; maxScale?: number }) {
  const { fontScale } = useWindowDimensions();
  const { fontSize = 15, color = colors.parchmentMuted, width, marginLeft, marginTop } = StyleSheet.flatten(style) ?? {};
  const grown = fontSize * Math.min(fontScale, maxScale);
  const size = Math.round(grown * (name === 'on' || name === 'off' ? 1.1 : name === 'check' || name === 'close' ? 0.85 : 0.75));
  const line = { fill: 'none', stroke: color, strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const path = PATHS[name];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.box, { width: width ?? size, height: size, marginLeft, marginTop }]}
    >
      <Svg width={size} height={size} viewBox="0 0 16 16">
        {path ? <Path d={path} {...line} /> : <Circle cx={8} cy={8} r={6.6} {...line} strokeWidth={1.6} />}
        {name === 'on' ? <Circle cx={8} cy={8} r={3.6} fill={color} /> : null}
      </Svg>
    </View>
  );
}

/** A quiet text link with the "go on" mark after its last word. */
export function More({ children, style, maxFontSizeMultiplier }: { children: ReactNode; style: StyleProp<TextStyle>; maxFontSizeMultiplier?: number }) {
  // Space above the words belongs to the pair, or the mark would sit too high beside them.
  const { marginTop, paddingTop, ...text } = StyleSheet.flatten(style) ?? {};
  return (
    <View style={[styles.more, { marginTop, paddingTop }]}>
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[text, styles.words]}>{children}</Text>
      <Mark name="next" style={text} maxScale={maxFontSizeMultiplier} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  more: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  words: { flexShrink: 1 },
});
