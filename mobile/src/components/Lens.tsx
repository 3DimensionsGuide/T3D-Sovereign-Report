import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { colors, labelStyle } from '@/theme/tokens';

/**
 * The T3D shape language. Every lens and every signal has its own shape AND colour,
 * so meaning never depends on colour alone.
 *
 *  Lenses : Vehicle = diamond, Road = triangle, Stoplight = dot.
 *  Signals: Go = ringed check, Pause = square with a bar, Slow = hexagon with a mark, not read = plain ring.
 *  Single contacts: easy = wave, friction = zigzag, neutral = two circles.
 */
export type LensName = 'vehicle' | 'road' | 'stoplight';
export type SignalKind = 'flow' | 'friction' | 'caution' | 'neutral';

export const LENS_COLOR: Record<LensName, string> = {
  vehicle: colors.vehicle,
  road: colors.road,
  stoplight: colors.stoplight,
};

/** Lighter tints for small lens-coloured TEXT, so it reads at WCAG AAA (7:1) on the dark base. Icons keep the brand colours. */
export const LENS_TEXT: Record<LensName, string> = {
  vehicle: '#E5A93C',
  road: '#5BD08F',
  stoplight: '#F79A95',
};

export const LENS_LABEL: Record<LensName, string> = {
  vehicle: 'The Vehicle',
  road: 'The Road',
  stoplight: 'The Stoplight',
};

/** How one contact feels: a transit to your chart, or two planets inside it. */
export type FeelKind = 'flow' | 'friction' | 'neutral';

/**
 * The words for a single contact. Go, Slow and Pause belong to a day, a lens on that day, or a decision, never to one
 * transit: a day can say Slow while a transit in it is easy.
 */
export const FEEL_LABEL: Record<FeelKind, string> = { flow: 'Easy', friction: 'Friction', neutral: 'Neutral' };

/**
 * Signal colours: one green and one light red, the same tints as the Road and Stoplight text, and the sun
 * gold for Slow. Shape and word always come with them, so a signal never leans on colour alone.
 */
export const SIGNAL_COLOR: Record<SignalKind, string> = {
  flow: '#5BD08F',
  friction: '#F79A95',
  caution: colors.sun,
  neutral: colors.parchmentMuted,
};

/** Maps the old text glyphs to a lens, so older screens can move over one at a time. */
export function lensFromGlyph(glyph: string): LensName | null {
  if (glyph === '◆') return 'vehicle';
  if (glyph === '▲') return 'road';
  if (glyph === '●') return 'stoplight';
  return null;
}

interface LensIconProps {
  lens: LensName;
  size?: number;
  color?: string;
  /** A hollow outline instead of a filled shape: "no data for this lens yet". */
  outline?: boolean;
}

/** Decorative: the lens name is always written next to it. */
export function LensIcon({ lens, size = 16, color, outline = false }: LensIconProps) {
  const c = color ?? LENS_COLOR[lens];
  const paint = outline
    ? { fill: 'none', stroke: c, strokeWidth: 2, strokeLinejoin: 'round' as const, opacity: 0.55 }
    : { fill: c };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {lens === 'vehicle' ? <Polygon points="12,2 22,12 12,22 2,12" {...paint} /> : null}
      {lens === 'road' ? <Polygon points="12,3 22,21 2,21" {...paint} /> : null}
      {lens === 'stoplight' ? <Circle cx="12" cy="12" r="8.5" {...paint} /> : null}
    </Svg>
  );
}

interface SignalMarkerProps {
  kind: SignalKind;
  size?: number;
  color?: string;
}

/** Go, Slow and Pause. Decorative: the word is always written next to it. */
export function SignalMarker({ kind, size = 16, color }: SignalMarkerProps) {
  const c = color ?? SIGNAL_COLOR[kind];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {kind === 'flow' ? (
        <>
          <Circle cx="12" cy="12" r="10" fill="none" stroke={c} strokeWidth={2.4} />
          <Path d="M7 12.5 L10.5 16 L17 8.5" fill="none" stroke={c} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
      {kind === 'friction' ? (
        <>
          <Rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="none" stroke={c} strokeWidth={2.4} />
          <Path d="M7 12 H17" stroke={c} strokeWidth={2.4} strokeLinecap="round" />
        </>
      ) : null}
      {kind === 'neutral' ? <Circle cx="12" cy="12" r="10" fill="none" stroke={c} strokeWidth={2.4} /> : null}
      {kind === 'caution' ? (
        <>
          <Polygon points="12,2 20.5,7 20.5,17 12,22 3.5,17 3.5,7" fill="none" stroke={c} strokeWidth={2.4} strokeLinejoin="round" />
          <Path d="M12 7.5 V13" stroke={c} strokeWidth={2.4} strokeLinecap="round" />
          <Circle cx="12" cy="16.4" r="1.3" fill={c} />
        </>
      ) : null}
    </Svg>
  );
}

/**
 * The mark for a single contact: a smooth wave when it is easy, a zigzag for friction, two circles for a blend. Kept
 * apart from the Go, Slow and Pause shapes on purpose. Decorative: the word is always written next to it.
 */
export function FeelMark({ kind, size = 16, color }: { kind: FeelKind; size?: number; color?: string }) {
  const c = color ?? SIGNAL_COLOR[kind];
  const line = { fill: 'none', stroke: c, strokeWidth: 2.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {kind === 'flow' ? <Path d="M2 14 C4.5 6.5 9.5 6.5 12 12 S19.5 17.5 22 10" {...line} /> : null}
      {kind === 'friction' ? <Path d="M2 16.5 L8 6.5 L15.5 17.5 L22 7.5" {...line} strokeLinejoin="miter" /> : null}
      {kind === 'neutral' ? (
        <>
          <Circle cx="9" cy="12" r="6.5" {...line} strokeWidth={2.2} />
          <Circle cx="15" cy="12" r="6.5" {...line} strokeWidth={2.2} />
        </>
      ) : null}
    </Svg>
  );
}

/** A lens icon followed by a short label, in the AAA-safe lens text colour. */
export function LensLabel({ lens, children }: { lens: LensName; children: ReactNode }) {
  return (
    <View style={labelStyles.row}>
      <LensIcon lens={lens} size={13} />
      <Text style={[labelStyles.text, { color: LENS_TEXT[lens] }]}>{children}</Text>
    </View>
  );
}

const labelStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { ...labelStyle },
});
