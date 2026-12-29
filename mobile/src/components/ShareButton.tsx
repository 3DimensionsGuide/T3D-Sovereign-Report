import { StyleSheet } from 'react-native';
import { router, type Href } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { Pressable } from '@/components/Pressable';
import { tap } from '@/lib/haptics';
import type { ShareKind } from '@/lib/shareCards';
import { colors, space } from '@/theme/tokens';

/** The round share button at the top right of a picture. It opens the Share screen on that picture. */
export function ShareButton({ label, kind }: { label: string; kind: ShareKind }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => { tap(); router.push({ pathname: '/share-card', params: { kind } } as unknown as Href); }}
      style={styles.share}
    >
      <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
        <Path d="M10 12.5V2.5M6.5 6L10 2.5L13.5 6M5 9H4V17.5H16V9H15" stroke={colors.parchment} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  share: {
    position: 'absolute', right: -4, top: -space.md, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(60,64,72,0.5)',
  },
});
