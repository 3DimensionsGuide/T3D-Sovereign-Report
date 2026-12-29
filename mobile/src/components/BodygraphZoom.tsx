import type { ReactNode } from 'react';
import { Modal, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { buildBodygraphScene } from '@/charts/bodygraph';
import { Pressable } from '@/components/Pressable';
import { SceneView } from '@/components/SceneView';
import { colors, fonts, labelStyle, space, TOUCH } from '@/theme/tokens';

/**
 * The full map: every gate and channel, full screen. The iPhone's own scroll view does the pinch (one to four times)
 * and the pan, so it feels like zooming a photo. Close sits at the top within thumb reach of the status bar.
 */
export function BodygraphZoom({ visible, onClose, scene, label, title = 'Your bodygraph', legend }: {
  visible: boolean;
  onClose: () => void;
  scene: NonNullable<ReturnType<typeof buildBodygraphScene>>;
  label: string;
  title?: string;
  /** What the marks mean, under the drawing. */
  legend?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  // Measured by the app. A full-screen window measures its own as zero, which put Close under the battery.
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="fade" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={[styles.zoomRoot, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.zoomBar}>
          <Text accessibilityRole="header" style={styles.zoomTitle}>{title}</Text>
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
        {legend ? <View style={styles.legend}>{legend}</View> : null}
        <Text style={styles.zoomHint}>Pinch to zoom. Drag to move around.</Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  zoomRoot: { flex: 1, backgroundColor: colors.obsidian },
  zoomBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg, minHeight: TOUCH },
  zoomTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  close: { minHeight: TOUCH, minWidth: TOUCH, alignItems: 'flex-end', justifyContent: 'center' },
  closeText: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment },
  zoomScroll: { flex: 1 },
  zoomContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  legend: { paddingHorizontal: space.lg, paddingTop: space.sm },
  zoomHint: { ...labelStyle, color: colors.parchmentMuted, textAlign: 'center', paddingVertical: space.md },
});
