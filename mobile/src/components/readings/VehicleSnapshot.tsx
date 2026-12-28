import { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { buildBodygraphScene } from '@/charts/bodygraph';
import { SceneView } from '@/components/SceneView';
import { Pressable } from '@/components/Pressable';
import { LENS_TEXT } from '@/components/Lens';
import { tap } from '@/lib/haptics';
import { useChartData } from '@/lib/useChartData';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, fonts, labelStyle, space, themes, TOUCH } from '@/theme/tokens';

const T = themes.readings;

/** Widest the inline bodygraph gets, so on a large phone it stays a figure and not a wall. */
const FIGURE_MAX = 340;

/**
 * Your bodygraph at the top of the Vehicle reading: the full width of the card, so its centers and gate
 * numbers can be read, with your Type, Authority and Profile underneath. Tap it to open it full screen,
 * where it can be pinched up to four times larger.
 */
export function VehicleSnapshot() {
  const chart = useT3DStore((s) => s.chart);
  const hd = useChartData(chart?.leadId).data?.humanDesign;
  const scene = useMemo(() => (hd ? buildBodygraphScene(hd) : null), [hd]);
  const [zoomed, setZoomed] = useState(false);
  if (!hd || !scene) return null;
  const rows: [string, string][] = [
    ['Type', hd.type],
    ['Authority', hd.authority],
    ['Profile', hd.profile],
  ];
  const label = `Your bodygraph. ${rows.map(([k, v]) => `${k}: ${v}`).join('. ')}. ${hd.definedCenters.length} of 9 centers defined.`;
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} Double tap to open it full screen and zoom in.`}
        onPress={() => { tap(); setZoomed(true); }}
        style={({ pressed }) => [styles.figure, pressed && { opacity: 0.85 }]}
      >
        <SceneView scene={scene} label={label} />
      </Pressable>
      <Text style={styles.hint}>Tap to enlarge</Text>
      {/* Type gets the full width: "Manifesting Generator" broke mid-word in a third of the card. */}
      <View style={styles.facts}>
        <View style={styles.fact}>
          <Text style={styles.k}>{rows[0]![0]}</Text>
          <Text style={styles.v}>{rows[0]![1]}</Text>
        </View>
      </View>
      <View style={styles.factPair}>
        {rows.slice(1).map(([k, v]) => (
          <View key={k} style={styles.fact}>
            <Text style={styles.k}>{k}</Text>
            <Text style={styles.v}>{v}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.count}>{`${hd.definedCenters.length} of 9 centers defined`}</Text>
      <BodygraphZoom visible={zoomed} onClose={() => setZoomed(false)} scene={scene} label={label} />
    </View>
  );
}

/**
 * The bodygraph full screen. The iPhone's own scroll view does the pinch (one to four times) and the pan,
 * so it feels like zooming a photo. Close sits at the top within thumb reach of the status bar.
 */
function BodygraphZoom({ visible, onClose, scene, label }: { visible: boolean; onClose: () => void; scene: NonNullable<ReturnType<typeof buildBodygraphScene>>; label: string }) {
  const { width } = useWindowDimensions();
  // Measured by the app. A full-screen window measures its own as zero, which put Close under the battery.
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="fade" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={[styles.zoomRoot, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.zoomBar}>
          <Text accessibilityRole="header" style={styles.zoomTitle}>Your bodygraph</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            style={({ pressed }) => [styles.close, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>
        <ScrollView
          style={styles.zoomScroll}
          contentContainerStyle={styles.zoomContent}
          maximumZoomScale={4}
          minimumZoomScale={1}
          bouncesZoom
          centerContent
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={{ width: width - space.lg * 2 }}>
            <SceneView scene={scene} label={label} />
          </View>
        </ScrollView>
        <Text style={styles.zoomHint}>Pinch to zoom. Drag to move around.</Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: space.sm, alignItems: 'center', paddingVertical: space.sm,
  },
  figure: { width: '100%', maxWidth: FIGURE_MAX },
  hint: { ...labelStyle, color: colors.parchmentMuted },
  facts: { flexDirection: 'row', alignSelf: 'stretch', gap: space.sm, paddingTop: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: T.rule },
  factPair: { flexDirection: 'row', alignSelf: 'stretch', gap: space.sm },
  fact: { flex: 1, gap: 2, alignItems: 'center' },
  k: { ...labelStyle, color: LENS_TEXT.vehicle },
  v: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 17, lineHeight: 23, color: colors.parchment, textAlign: 'center' },
  count: { fontFamily: fonts.body, fontSize: 13, color: colors.parchmentMuted },
  zoomRoot: { flex: 1, backgroundColor: colors.obsidian },
  zoomBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg, minHeight: TOUCH },
  zoomTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  close: { minHeight: TOUCH, minWidth: TOUCH, alignItems: 'flex-end', justifyContent: 'center' },
  closeText: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment },
  zoomScroll: { flex: 1 },
  zoomContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  zoomHint: { ...labelStyle, color: colors.parchmentMuted, textAlign: 'center', paddingVertical: space.md },
});
