import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { BodygraphData, DualVehicleGuide } from '@/charts/chartTypes';
import type { VehicleSide } from '@/components/ChartPanels';
import { Disclosure } from '@/components/Disclosure';
import { Term } from '@/components/Explain';
import { Merkabah } from '@/components/Merkabah';
import { Pressable } from '@/components/Pressable';
import { select } from '@/lib/haptics';
import { vehiclesFitSideBySide } from '@/lib/merkabah';
import { colors, fonts, guidance, labelStyle, radius, space } from '@/theme/tokens';

const authorityName = (a: string) => (/authority/i.test(a) ? a : `${a} Authority`);

const SIDES = {
  earthly: { name: 'Earthly', covers: 'Work and practical life' },
  cosmic: { name: 'Cosmic', covers: 'Creative and spiritual callings' },
} as const;

/** The Earthly and Cosmic Vehicles side by side, and how to drive both. Each side opens its own bodygraph. */
export function DualVehicleCard({ earthly, cosmic, guide, birthTimeKnown, onOpen }: {
  earthly: BodygraphData;
  cosmic: BodygraphData;
  guide: DualVehicleGuide;
  birthTimeKnown: boolean;
  onOpen: (side: VehicleSide) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = !vehiclesFitSideBySide(width, fontScale);
  const column = (side: VehicleSide, hd: BodygraphData) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${SIDES[side].name} Vehicle, for ${SIDES[side].covers.toLowerCase()}. ${hd.type}. Strategy: ${hd.strategy}. ${authorityName(hd.authority)}. ${hd.profile} Profile. Opens its bodygraph.`}
      onPress={() => { select(); onOpen(side); }}
      style={({ pressed }) => [styles.column, !stacked && styles.half, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.sideHead}>
        <Merkabah size={18} only={side} />
        <Text style={styles.sideName}>{SIDES[side].name}</Text>
      </View>
      <Text style={styles.covers}>{SIDES[side].covers}</Text>
      <Text style={styles.type}>{hd.type}</Text>
      <Text style={styles.fact}>{hd.strategy}</Text>
      <Text style={styles.fact}>{authorityName(hd.authority)}</Text>
      <Text style={styles.fact}>{hd.profile} Profile</Text>
      <Text style={styles.link}>Bodygraph ›</Text>
    </Pressable>
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <Text accessibilityRole="header" style={styles.title}>Your two vehicles</Text>
          <Text style={guidance}>You drive both at once, down one road.</Text>
        </View>
        <View style={styles.star}>
          <Merkabah size={64} />
          <Text style={styles.caption}><Term id="hd:merkabah">Merkabah</Term></Text>
        </View>
      </View>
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
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment },
  star: { alignItems: 'center', gap: 2 },
  caption: { fontFamily: fonts.body, fontSize: 12, color: colors.parchmentMuted },
  columns: { flexDirection: 'row', gap: space.sm },
  stacked: { flexDirection: 'column' },
  half: { flex: 1 },
  column: { gap: 6, paddingVertical: space.md, paddingHorizontal: 12, borderRadius: radius.md, backgroundColor: colors.surfaceRaised },
  sideHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sideName: { ...labelStyle, color: colors.parchment },
  type: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 17, lineHeight: 23, color: colors.parchment },
  fact: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.parchment },
  covers: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
  link: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment, marginTop: 'auto', paddingTop: space.sm },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
});
