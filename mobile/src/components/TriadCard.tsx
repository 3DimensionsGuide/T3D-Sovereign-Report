import { useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Chevron } from '@/components/Chevron';
import { TermPressable } from '@/components/Explain';
import { LensIcon, type LensName } from '@/components/Lens';
import { LensTile } from '@/components/OpenerArt';
import { More } from '@/components/Mark';
import { Pressable } from '@/components/Pressable';
import { select } from '@/lib/haptics';
import { animateLayout } from '@/lib/motion';
import { colors, fonts, labelStyle, radius, space, themes } from '@/theme/tokens';

export interface TriadRow {
  label: string;
  value: string;
  /** Glossary id for the label (tap to learn what it means). */
  labelId?: string;
  /** Glossary id for the value. */
  valueId?: string;
  /** The value is words rather than a number, so it sits under its label with the full width to itself. */
  words?: boolean;
}

interface Props {
  lens: LensName;
  metaphor: 'The Vehicle' | 'The Road' | 'The Stoplight';
  system: string;
  rows: TriadRow[];
  /** Further rows kept behind a tap, so the card stays short. */
  moreRows?: TriadRow[];
  moreLabel?: string;
  /** Notes that belong to this lens, kept inside its card instead of floating between cards. */
  notes?: (string | null)[];
  /** Opens the full reading for this lens. */
  onOpen: () => void;
  openLabel: string;
}

/**
 * One lens of My Chart: the person's own glass for it on the left, its facts on the right. The three cards differ only
 * in the glass, so color belongs to the object and not to the box round it.
 */
export function TriadCard({ lens, metaphor, system, rows, moreRows, moreLabel = 'More', notes, onOpen, openLabel }: Props) {
  const [more, setMore] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  // Larger text or a small phone: the glass gives its room to the words.
  const tight = fontScale > 1.25 || width < 370;
  const tile = tight ? 76 : width < 390 ? 98 : 112;
  const shown = more && moreRows ? [...rows, ...moreRows] : rows;
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        {/* The link below says where this goes, so the picture is not read twice. */}
        <Pressable accessibilityElementsHidden importantForAccessibility="no" onPress={onOpen}>
          <LensTile lens={lens} width={tile} height={tile * 1.5} room={tight ? 14 : 17} />
        </Pressable>
        <View style={styles.facts}>
          <View style={styles.metaphorRow}>
            <LensIcon lens={lens} size={13} />
            <Text style={styles.metaphor}>{metaphor}</Text>
          </View>
          <Text accessibilityRole="header" style={styles.system}>{system}</Text>
          {shown.map((row) => (
            <Fact key={row.label} row={row} />
          ))}
        </View>
      </View>
      {notes?.filter(Boolean).map((n) => (
        <Text key={n} style={styles.note}>{n}</Text>
      ))}
      <View style={styles.links}>
        <Pressable accessibilityRole="button" accessibilityLabel={openLabel} onPress={onOpen} style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}>
          <More style={styles.linkText}>{openLabel}</More>
        </Pressable>
        {moreRows?.length ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: more }}
            accessibilityLabel={`${moreLabel}. ${more ? 'Expanded.' : 'Double tap to show.'}`}
            onPress={() => {
              select();
              animateLayout();
              setMore((v) => !v);
            }}
            style={({ pressed }) => [styles.link, styles.moreLink, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.linkText}>{more ? 'Show fewer' : moreLabel}</Text>
            <Chevron open={more} style={styles.chevron} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/** One fact. When it has a meaning to read, the whole row is the button, not only the few letters of the value. */
function Fact({ row }: { row: TriadRow }) {
  const id = row.valueId ?? row.labelId;
  const shape = row.words ? styles.stack : styles.row;
  const words = (
    <>
      <Text style={styles.rowLabel}>{row.label}</Text>
      <Text style={[styles.rowValue, row.words && styles.words, id !== undefined && styles.linked]}>{row.value}</Text>
    </>
  );
  if (!id) return <View style={shape}>{words}</View>;
  return <TermPressable id={id} label={`${row.label}: ${row.value}`} style={shape}>{words}</TermPressable>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: themes.chart.surface, borderRadius: radius.lg, padding: space.md, paddingBottom: space.sm, gap: space.sm },
  top: { flexDirection: 'row', gap: space.md },
  facts: { flex: 1, paddingRight: space.xs },
  metaphorRow: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingTop: 2 },
  metaphor: { ...labelStyle, color: colors.parchmentMuted },
  system: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment, marginTop: 2, marginBottom: 2 },
  // A value too long for the line drops below its label whole, instead of breaking beside it.
  row: { minHeight: 44, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', columnGap: 10 },
  rowLabel: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted },
  rowValue: { marginLeft: 'auto', fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.parchment, textAlign: 'right' },
  stack: { minHeight: 48, justifyContent: 'center', gap: 1, paddingBottom: 4 },
  linked: { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: colors.parchment },
  words: { marginLeft: 0, textAlign: 'left' },
  note: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted, paddingHorizontal: space.xs },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md, paddingHorizontal: space.xs },
  link: { minHeight: 48, justifyContent: 'center' },
  moreLink: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  linkText: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21, color: colors.parchment },
  chevron: { fontSize: 17, color: colors.parchment },
});
