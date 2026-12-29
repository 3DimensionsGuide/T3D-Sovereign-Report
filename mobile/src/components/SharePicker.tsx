import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LAMP_DARK, LAMP_LIT } from '@/components/LampArt';
import { LensTile } from '@/components/OpenerArt';
import { Pressable } from '@/components/Pressable';
import { Sigil } from '@/components/Sigil';
import type { ChartResult } from '@/lib/api';
import { select } from '@/lib/haptics';
import { SHARE_KINDS, type ShareKind } from '@/lib/shareCards';
import type { LampState } from '@/lib/triadTypes';
import { colors, fonts, radius, space, themes } from '@/theme/tokens';

const STAR: number = require('../../assets/images/share/star.webp');
const W = 84;
const H = 108;
const STEP = W + 12;

/** The pictures to choose from, each shown small with its whole name. */
export function SharePicker({ value, onChange, chart, birthTimeKnown, lamp }: {
  value: ShareKind;
  onChange: (next: ShareKind) => void;
  chart: ChartResult;
  birthTimeKnown: boolean;
  /** Today's signal, or null while it loads. */
  lamp: LampState | null;
}) {
  const row = useRef<ScrollView | null>(null);
  const first = useRef(SHARE_KINDS.findIndex((k) => k.value === value));
  // Opened on a picture further along, the row starts with that one in view.
  useEffect(() => {
    if (first.current > 2) requestAnimationFrame(() => row.current?.scrollTo({ x: (first.current - 1) * STEP, animated: false }));
  }, []);

  const picture: Record<ShareKind, React.ReactNode> = {
    today: <Image source={lamp ? LAMP_LIT[lamp] : LAMP_DARK.slow} style={styles.lamp} contentFit="fill" />,
    vehicles: <Image source={STAR} style={styles.star} contentFit="fill" />,
    sigil: <Sigil chart={chart} birthTimeKnown={birthTimeKnown} size={W} />,
    profile: (
      <View style={styles.stack}>
        <LensTile lens="vehicle" width={W} height={H / 3 - 1} square />
        <LensTile lens="road" width={W} height={H / 3 - 1} square />
        <LensTile lens="stoplight" width={W} height={H / 3 - 1} square />
      </View>
    ),
    carousel: (
      <View style={styles.trio}>
        <LensTile lens="vehicle" width={W / 3 - 1} height={H} square />
        <LensTile lens="road" width={W / 3 - 1} height={H} square />
        <LensTile lens="stoplight" width={W / 3 - 1} height={H} square />
      </View>
    ),
    wallpaper: <View style={styles.paper}><Sigil chart={chart} birthTimeKnown={birthTimeKnown} size={46} /></View>,
  };

  return (
    <ScrollView ref={row} horizontal showsHorizontalScrollIndicator={false} style={styles.row} contentContainerStyle={styles.content}>
      {SHARE_KINDS.map((k) => {
        const on = k.value === value;
        return (
          <Pressable
            key={k.value}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={k.label}
            onPress={() => { if (!on) select(); onChange(k.value); }}
            style={styles.item}
          >
            <View style={[styles.ring, on && styles.ringOn]}>
              <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.thumb, k.value === 'vehicles' && styles.slate]}>
                {picture[k.value]}
              </View>
            </View>
            <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={[styles.label, on && styles.labelOn]}>{k.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { marginHorizontal: -space.lg },
  content: { paddingHorizontal: space.lg - 3, gap: 6 },
  item: { alignItems: 'center', gap: 6, minWidth: STEP - 6 },
  ring: { padding: 3, borderRadius: radius.md + 5, backgroundColor: 'transparent' },
  ringOn: { backgroundColor: colors.parchment },
  thumb: { width: W, height: H, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.obsidian, alignItems: 'center', justifyContent: 'center' },
  slate: { backgroundColor: themes.chart.surface },
  lamp: { position: 'absolute', left: -6, top: -4, width: 96, height: 106 },
  star: { width: 92, height: 103 },
  stack: { gap: 1.5 },
  trio: { flexDirection: 'row', gap: 1.5 },
  paper: { paddingTop: 30 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, color: colors.parchmentMuted },
  labelOn: { fontFamily: fonts.bodyBold, color: colors.parchment },
});
