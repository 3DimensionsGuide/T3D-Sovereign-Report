import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { select } from '@/lib/haptics';
import { Term } from '@/components/Explain';
import { LensIcon, lensFromGlyph } from '@/components/Lens';
import { labelStyle, colors, fonts, radius, space } from '@/theme/tokens';

import { AccentView } from '@/components/AccentView';
export interface TriadRow {
  label: string;
  value: string;
  /** Glossary id for the label (tap to learn what it means). */
  labelId?: string;
  /** Glossary id for the value. */
  valueId?: string;
}

interface Props {
  /** The accent color for this system (amber / emerald / crimson). */
  accent: string;
  /** Shape glyph — a second signal beyond color. */
  glyph: string;
  metaphor: 'The Vehicle' | 'The Road' | 'The Stoplight';
  system: string;
  rows: TriadRow[];
  /** Further rows kept behind a tap, so the card stays short. */
  moreRows?: TriadRow[];
  moreLabel?: string;
  /** A small drawing at the right of the header. */
  drawing?: ReactNode;
  /** One word under the drawing that says what it is ("Pinnacles"), so it is never a puzzle. */
  drawingCaption?: string;
  /** Notes that belong to this lens, kept inside its card instead of floating between cards. */
  notes?: (string | null)[];
  /** Opens the full reading for this lens. */
  onOpen?: () => void;
  openLabel?: string;
}

export function TriadCard({ accent, glyph, metaphor, system, rows, moreRows, moreLabel = 'More', drawing, drawingCaption, notes, onOpen, openLabel }: Props) {
  const [more, setMore] = useState(false);
  const shown = more && moreRows ? [...rows, ...moreRows] : rows;
  return (
    <AccentView
      style={[styles.card, { borderLeftColor: accent }]}
    >
      <View style={styles.header}>
        {lensFromGlyph(glyph) ? <LensIcon lens={lensFromGlyph(glyph)!} size={26} color={accent} /> : <Text style={[styles.glyph, { color: accent }]}>{glyph}</Text>}
        <View style={styles.flex}>
          <Text style={styles.metaphor}>{metaphor}</Text>
          <Text style={styles.system}>{system}</Text>
        </View>
        {drawing ? (
          <View style={styles.drawing}>
            {drawing}
            {drawingCaption ? <Text style={styles.caption}>{drawingCaption}</Text> : null}
          </View>
        ) : null}
      </View>
      <View style={styles.rows}>
        {shown.map((row) => (
          <View key={row.label} style={styles.row}>
            {/* One underline per row: the value is the tap target, explaining the value or, failing that, the label. */}
            <Text style={styles.rowLabel}>{row.label}</Text>
            <Text style={styles.rowValue}>
              {row.valueId ?? row.labelId ? <Term id={(row.valueId ?? row.labelId)!}>{row.value}</Term> : row.value}
            </Text>
          </View>
        ))}
      </View>
      {notes?.filter(Boolean).map((n) => (
        <Text key={n} style={styles.note}>{n}</Text>
      ))}
      {moreRows?.length ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: more }}
          accessibilityLabel={`${moreLabel}. ${more ? 'Expanded.' : 'Double tap to show.'}`}
          onPress={() => {
            select();
            setMore((v) => !v);
          }}
          style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.linkText}>{more ? 'Show fewer' : moreLabel}</Text>
        </Pressable>
      ) : null}
      {onOpen ? (
        <Pressable accessibilityRole="button" accessibilityLabel={openLabel} onPress={onOpen} style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}>
          <Text style={styles.linkText}>{openLabel} ›</Text>
        </Pressable>
      ) : null}
    </AccentView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.charcoal,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.hairline,
    borderLeftWidth: 4,
    padding: space.lg,
    gap: space.md,
  },
  flex: { flex: 1 },
  link: { minHeight: 48, justifyContent: 'center' },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.gold },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  glyph: { fontSize: 24 },
  metaphor: { ...labelStyle, color: colors.parchmentMuted },
  system: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  rows: { gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.md },
  rowLabel: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted, flexShrink: 0 },
  rowValue: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment, textAlign: 'right', flexShrink: 1 },
  drawing: { alignItems: 'center', gap: 2 },
  caption: { fontFamily: fonts.body, fontSize: 12, color: colors.parchmentMuted },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
});
