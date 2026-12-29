import type { MutableRefObject } from 'react';
import { More } from '@/components/Mark';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import type { BodygraphData, DualVehicleGuide } from '@/charts/chartTypes';
import type { VehicleSide } from '@/components/ChartPanels';
import { Disclosure } from '@/components/Disclosure';
import { Term } from '@/components/Explain';
import { Merkabah } from '@/components/Merkabah';
import { MerkabahStar, startAngle } from '@/components/MerkabahStar';
import { Pressable } from '@/components/Pressable';
import { select } from '@/lib/haptics';
import { vehiclesFitSideBySide } from '@/lib/merkabah';
import { earthlyShare, STAR, type Facing } from '@/lib/star';
import { colors, fonts, guidance, labelStyle, radius, space, themes } from '@/theme/tokens';

const T = themes.chart;
/** A column at rest, and with its vehicle facing the reader. Text on both stays above 7:1. */
const COLUMN = '#272C34';
const COLUMN_LIT = '#3E4249';

const authorityName = (a: string) => (/authority/i.test(a) ? a : `${a} Authority`);

const SIDES = {
  earthly: { name: 'Earthly', covers: 'Work and practical life' },
  cosmic: { name: 'Cosmic', covers: 'Creative and spiritual callings' },
} as const;

/** The light on a column. It comes up as that vehicle turns to the front of the star, and never hides the other one. */
function FacingLight({ angle, side }: { angle: SharedValue<number>; side: Facing }) {
  const light = useAnimatedStyle(() => {
    const share = earthlyShare(angle.value);
    return { opacity: side === 'earthly' ? share : 1 - share };
  });
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.light, light]} />;
}

/**
 * The Earthly and Cosmic Vehicles as one star to turn, with both side by side under it and how to drive both. Each side
 * opens its own bodygraph.
 */
export function DualVehicleCard({ earthly, cosmic, guide, birthTimeKnown, onOpen, seen, checkSeen }: {
  earthly: BodygraphData;
  cosmic: BodygraphData;
  guide: DualVehicleGuide;
  birthTimeKnown: boolean;
  onOpen: (side: VehicleSide) => void;
  /** True once My Chart has been opened. The page is built ahead, and the star's pictures wait until then. */
  seen: boolean;
  /** Called by the page as it scrolls. */
  checkSeen: MutableRefObject<(() => void) | null>;
}) {
  const angle = useSharedValue(startAngle());
  const { width, fontScale } = useWindowDimensions();
  const stacked = !vehiclesFitSideBySide(width, fontScale);
  const column = (side: VehicleSide, hd: BodygraphData) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${SIDES[side].name} Vehicle, for ${SIDES[side].covers.toLowerCase()}. ${hd.type}. Strategy: ${hd.strategy}. ${authorityName(hd.authority)}. ${hd.profile} Profile. Opens its bodygraph.`}
      onPress={() => { select(); onOpen(side); }}
      style={({ pressed }) => [styles.column, !stacked && styles.half, pressed && { opacity: 0.7 }]}
    >
      <FacingLight angle={angle} side={side} />
      <View style={styles.sideHead}>
        <Merkabah size={18} only={side} />
        <Text style={styles.sideName}>{SIDES[side].name}</Text>
      </View>
      <Text style={styles.covers}>{SIDES[side].covers}</Text>
      <Text style={styles.type}>{hd.type}</Text>
      <Text style={styles.fact}>{hd.strategy}</Text>
      <Text style={styles.fact}>{authorityName(hd.authority)}</Text>
      <Text style={styles.fact}>{hd.profile} Profile</Text>
      <More style={styles.link}>Bodygraph</More>
    </Pressable>
  );

  return (
    <View style={styles.card}>
      <View>
        <Text accessibilityRole="header" style={styles.title}>Your two vehicles</Text>
        <Text style={[guidance, styles.lede]}>You drive both at once, down one road.</Text>
      </View>
      <View style={styles.star}>
        {seen ? <MerkabahStar angle={angle} checkSeen={checkSeen} /> : null}
      </View>
      <Text style={styles.caption}>Turn your <Term id="hd:merkabah">Merkabah</Term> with your finger.</Text>
      <View style={[styles.columns, stacked && styles.stacked]}>
        {column('earthly', earthly)}
        {column('cosmic', cosmic)}
      </View>
      {birthTimeKnown ? null : (
        <Text style={styles.note}>Both use 12:00 noon because no birth time was entered, so these could change with your real time.</Text>
      )}
      <Disclosure label="How to drive both">
        {guide.steps.map((s) => <Text key={s} style={styles.body}>{s}</Text>)}
        <Text style={styles.body}>{guide.balance}</Text>
        <Text style={styles.note}>{guide.about}</Text>
      </Disclosure>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: T.surface, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment },
  /** The glow round the star reaches past its points, so the words above and below can sit a little closer. */
  star: { height: STAR.height, marginTop: -space.sm, marginBottom: -space.md },
  caption: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, textAlign: 'center', color: colors.parchmentMuted },
  columns: { flexDirection: 'row', gap: space.sm },
  stacked: { flexDirection: 'column' },
  half: { flex: 1 },
  column: { gap: 6, paddingVertical: space.md, paddingHorizontal: 12, borderRadius: radius.md, backgroundColor: COLUMN, overflow: 'hidden' },
  light: { backgroundColor: COLUMN_LIT },
  sideHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sideName: { ...labelStyle, color: colors.parchment },
  lede: { fontSize: 15, lineHeight: 22 },
  type: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 23, color: colors.parchment },
  fact: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.parchment },
  covers: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: 'rgba(245,245,243,0.88)' },
  link: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment, marginTop: 'auto', paddingTop: space.sm },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
});
