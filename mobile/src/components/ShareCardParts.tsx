import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type TextProps } from 'react-native';
import { POST, STORY } from '@/lib/shareCards';
import { colors, fonts } from '@/theme/tokens';

/** Share pictures are drawn on a fixed canvas, so their words never grow with the phone's text size. */
export function CardText({ style, ...rest }: TextProps) {
  return <Text allowFontScaling={false} {...rest} style={[styles.text, style]} />;
}

/** The solid, square canvas of one picture. Read aloud as one image. */
export function ShareCanvas({ tall, color = colors.obsidian, label, children }: { tall: boolean; color?: string; label: string; children: ReactNode }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={[styles.canvas, tall ? STORY : POST, { backgroundColor: color }]}>
      {children}
    </View>
  );
}

/** The quiet last line: what this is on the left, where to make your own on the right. */
export function ShareFoot({ left, tall }: { left: string; tall: boolean }) {
  return (
    <View style={[styles.foot, { bottom: tall ? 26 : 14 }]}>
      <CardText numberOfLines={1} style={[styles.footText, styles.footLeft]}>{left}</CardText>
      <CardText style={styles.footText}>3dimensions.guide</CardText>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { overflow: 'hidden' },
  text: { fontFamily: fonts.body, color: colors.parchment },
  foot: { position: 'absolute', left: 22, right: 22, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  footText: { fontFamily: fonts.bodyMedium, fontSize: 12.5, lineHeight: 17, color: '#C9C9C6' },
  footLeft: { flexShrink: 1 },
});
