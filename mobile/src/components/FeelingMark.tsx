import Svg, { Circle, Path } from 'react-native-svg';
import type { Feeling } from '@/lib/dayLog';
import { colors } from '@/theme/tokens';

/**
 * The shape for a day's check-in, drawn rather than typed so all three are the same size: an empty ring for
 * Clear, a half-filled ring for Mixed and a full disc for Heavy. Decorative: the word is always next to it.
 */
export function FeelingMark({ feeling, size = 22, color = colors.parchment }: { feeling: Feeling; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {feeling === 'heavy' ? (
        <Circle cx="12" cy="12" r="10" fill={color} />
      ) : (
        <Circle cx="12" cy="12" r="9.6" fill="none" stroke={color} strokeWidth={1.8} />
      )}
      {feeling === 'mixed' ? <Path d="M12 2.4 A9.6 9.6 0 0 0 12 21.6 Z" fill={color} /> : null}
    </Svg>
  );
}
