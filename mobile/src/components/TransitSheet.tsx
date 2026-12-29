import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { Sheet } from '@/components/Sheet';
import { LensIcon, LensLabel, SignalMarker, TIMING_LABEL } from '@/components/Lens';
import { TriadLoader } from '@/components/TriadLoader';
import { useExplain } from '@/components/Explain';
import { ChartRequestError, requestTransitCard, type DailyTransitHit } from '@/lib/api';
import type { TransitCardData, TransitNature } from '@/lib/transitCardTypes';
import { useT3DStore } from '@/store/useT3DStore';
import { labelStyle, colors, fonts, radius, space, TOUCH } from '@/theme/tokens';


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
  const { open } = useExplain();
  const profile = useT3DStore((s) => s.profile);
  const chart = useT3DStore((s) => s.chart);
  const [card, setCard] = useState<TransitCardData | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <Sheet visible={hit !== null} onClose={onClose}>
      {(leave) => (
        card ? (
          <>
            <LensLabel lens="stoplight">Transit</LensLabel>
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

            <View style={styles.meet}>
              <View style={styles.meetHead}>
                <LensIcon lens="vehicle" size={13} />
                <Text style={styles.meetLabel}>Meet it through your Strategy and Authority</Text>
              </View>
              <Text style={styles.body}>{card.meetIt.frame}</Text>
              {card.meetIt.strategy ? <Text style={styles.body}>{card.meetIt.strategy}</Text> : null}
              {card.meetIt.authority ? <Text style={styles.body}>{card.meetIt.authority}</Text> : null}
              {card.meetIt.cue ? <Text style={styles.muted}>{card.meetIt.cue}</Text> : null}
            </View>

            <Text style={styles.muted}>{card.reminder}</Text>

            <Text style={styles.label}>Learn the terms</Text>
            <View style={styles.chipWrap}>
              {card.related.map((id) => (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={`Explain ${id.split(':').pop()}`}
                  onPress={() => leave(() => open(id))}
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
        )
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: space.md, paddingVertical: space.xl },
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
    backgroundColor: colors.surfaceRaised,
  },
  meetHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meetLabel: { ...labelStyle, color: colors.parchmentMuted, flexShrink: 1 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: TOUCH,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
});
