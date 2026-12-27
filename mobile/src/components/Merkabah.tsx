import Svg, { Polygon } from 'react-native-svg';
import { merkabahPoints } from '@/lib/merkabah';
import { colors } from '@/theme/tokens';

/**
 * The two vehicles as one star: the Earthly triangle points down in amber, the Cosmic points up in ivory.
 * `only` draws one of them, as the small mark beside its name. Decorative: the names are always written.
 */
export function Merkabah({ size, only }: { size: number; only?: 'earthly' | 'cosmic' }) {
  const stroke = only ? 1.6 : 2;
  const p = merkabahPoints(size, stroke);
  const line = { strokeWidth: stroke, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {only !== 'cosmic' ? <Polygon points={p.earthly} fill={colors.vehicle} fillOpacity={0.2} stroke={colors.vehicle} {...line} /> : null}
      {only !== 'earthly' ? <Polygon points={p.cosmic} fill={colors.parchment} fillOpacity={0.12} stroke={colors.parchment} {...line} /> : null}
    </Svg>
  );
}
