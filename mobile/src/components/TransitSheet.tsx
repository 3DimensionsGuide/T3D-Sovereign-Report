import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { BarFade } from '@/components/BarFade';
import { LENS_TEXT, SignalMarker, TIMING_LABEL } from '@/components/Lens';
import { TriadLoader } from '@/components/TriadLoader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useExplain } from '@/components/Explain';
import { ChartRequestError, requestTransitCard, type DailyTransitHit } from '@/lib/api';
import type { TransitCardData, TransitNature } from '@/lib/transitCardTypes';
import { useT3DStore } from '@/store/useT3DStore';
import { labelStyle, colors, fonts, radius, space, TOUCH } from '@/theme/tokens';

import { AccentView } from '@/components/AccentView';

/**
 * The same word and icon the list uses (Go, Pause), followed by the server's short description. Older
 * servers send "Flow · an easy current", so only the part after the dot is kept.
 */
export function sheetNatureLine(nature: TransitNature, natureLine: string): string {
  const parts = natureLine.split(' · ');
  const descriptor = parts.length > 1 ? parts.slice(1).join(' · ') : natureLine;
  return `${TIMING_LABEL[nature]} · ${descriptor}`;
}

function Section({ label, children }: { label: string; children: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>{label}</Text>
      {children.split(/\n\n+/).map((p) => (
        <Text key={p} style={styles.body}>{p}</Text>
      ))}
    </View>
  );
}

/** Bottom sheet with the full meaning of one transit. Pass null to hide it. */
export function TransitSheet({ hit, onClose }: { hit: DailyTransitHit | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { open } = useExplain();
  const profile = useT3DStore((s) => s.profile);
  const chart = useT3DStore((s) => s.chart);
  const [card, setCard] = useState<TransitCardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!hit || !profile || !chart) {
      setCard(null);
      setError(null);
      return;
    }
    let live = true;
    setCard(null);
    setError(null);
    requestTransitCard({
      transiting: hit.transiting,
      natal: hit.natal,
      aspect: hit.aspect,
      nature: hit.nature,
      orb: hit.orb,
      peak: hit.peak,
      applying: hit.applying,
    })
      .then((data) => { if (live) setCard(data); })
      .catch((e: unknown) => {
        if (live) setError(e instanceof ChartRequestError ? e.message : 'Could not load that transit.');
      });
    return () => { live = false; };
  }, [hit, profile, chart]);

  const learn = (id: string) => {
    onClose();
    // Wait for this sheet to finish closing before the next one opens.
    setTimeout(() => open(id), 400);
  };

  return (
    <Modal visible={hit !== null} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.overlay}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" style={styles.backdrop} onPress={onClose} />
        <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.md) }]}>
          <View style={styles.grabber} />
          <View style={styles.topBar}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.barButton}>
              <Text style={styles.barButtonText}>Close ✕</Text>
            </Pressable>
            {scrolled ? <BarFade color={colors.charcoal} height={20} /> : null}
          </View>
          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={32}
            onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 4)}
          >
            {card ? (
              <>
                <Text style={styles.eyebrow}>● Transit</Text>
                <Text accessibilityRole="header" style={styles.title}>{card.title}</Text>
                <View style={styles.natureRow}>
                  <SignalMarker kind={card.nature} size={18} />
                  <Text style={styles.nature}>{sheetNatureLine(card.nature, card.natureLine)}</Text>
                </View>
                <Text style={styles.muted}>{card.timingState}</Text>

                <Section label="What it is">{card.whatItIs}</Section>
                <Section label="Where it lands">{card.whereItLands}</Section>
                <Section label="How long it lasts">{card.howLong}</Section>
                <Section label="Worth noticing">{card.invitation}</Section>

                <AccentView style={styles.meet}>
                  <Text style={styles.meetLabel}>Meet it through your Strategy and Authority</Text>
                  <Text style={styles.body}>{card.meetIt.frame}</Text>
                  {card.meetIt.strategy ? <Text style={styles.body}>{card.meetIt.strategy}</Text> : null}
                  {card.meetIt.authority ? <Text style={styles.body}>{card.meetIt.authority}</Text> : null}
                  {card.meetIt.cue ? <Text style={styles.muted}>{card.meetIt.cue}</Text> : null}
                </AccentView>

                <Text style={styles.muted}>{card.reminder}</Text>

                <Text style={styles.label}>Learn the terms</Text>
                <View style={styles.chipWrap}>
                  {card.related.map((id) => (
                    <Pressable
                      key={id}
                      accessibilityRole="button"
                      accessibilityLabel={`Explain ${id.split(':').pop()}`}
                      onPress={() => learn(id)}
                      style={styles.chip}
                    >
                      <Text style={styles.chipText}>{id.split(':').pop()?.replace(/^./, (c) => c.toUpperCase())}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : error ? (
              <View style={styles.center}>
                <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
              </View>
            ) : (
              <View style={styles.center} accessibilityLiveRegion="polite">
                <TriadLoader />
                <Text style={styles.muted}>Reading this transit…</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    maxHeight: '88%',
    backgroundColor: colors.charcoal,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.hairline,
    paddingTop: space.sm,
  },
  grabber: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.hairline },
  topBar: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: space.md, zIndex: 1 },
  barButton: { minHeight: TOUCH - 4, minWidth: 96, justifyContent: 'center', alignItems: 'flex-end' },
  barButtonText: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.3, color: colors.parchmentMuted },
  content: { paddingHorizontal: space.lg, paddingBottom: space.lg, gap: space.md },
  center: { alignItems: 'center', gap: space.md, paddingVertical: space.xl },
  eyebrow: { ...labelStyle, color: LENS_TEXT.stoplight },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 28, lineHeight: 35, color: colors.parchment },
  natureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  nature: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment, flexShrink: 1 },
  muted: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  error: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.danger, textAlign: 'center' },
  section: { gap: 6 },
  label: { ...labelStyle, color: colors.parchmentMuted },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 27, color: colors.parchment },
  meet: {
    gap: 8,
    padding: space.md,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.vehicle,
    backgroundColor: colors.surface,
  },
  meetLabel: { ...labelStyle, color: LENS_TEXT.vehicle },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: TOUCH,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
});
