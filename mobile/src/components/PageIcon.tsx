import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { LensIcon, type LensName } from '@/components/Lens';
import { colors } from '@/theme/tokens';

export type PageIconName = LensName | 'chart' | 'clock' | 'check' | 'info' | 'phone' | 'trash' | 'warning';

/** The small drawn icons on the side pages, in one line weight. Decorative: a heading always follows. */
export function PageIcon({ name, size = 24, color = colors.parchmentMuted }: { name: PageIconName; size?: number; color?: string }) {
  if (name === 'vehicle' || name === 'road' || name === 'stoplight') return <LensIcon lens={name} size={size - 2} />;
  const line = { fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {name === 'phone' ? <><Rect x="7" y="2.5" width="10" height="19" rx="2.5" {...line} /><Path d="M11 18.5h2" {...line} /></>
        : name === 'trash' ? <Path d="M4 6.5h16M9 6.5V4h6v2.5M6.5 6.5l1 14h9l1-14M10.2 10.5v6M13.8 10.5v6" {...line} />
        : name === 'warning' ? <><Path d="M12 3.5L21.5 20h-19z" {...line} /><Path d="M12 9.5v5M12 17.2v.1" {...line} /></>
        : <>
            <Circle cx="12" cy="12" r="9" {...line} />
            <Path
              d={name === 'clock' ? 'M12 7v5l3.5 2' : name === 'check' ? 'M8 12.3l2.8 2.8L16.2 9.5' : name === 'info' ? 'M12 11v5.5M12 7.6v.1' : 'M12 3v18M3 12h18'}
              {...line}
            />
          </>}
    </Svg>
  );
}
