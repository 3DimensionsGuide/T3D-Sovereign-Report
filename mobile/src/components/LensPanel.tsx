import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LensIcon, type LensName } from '@/components/Lens';
import { LensTile } from '@/components/OpenerArt';
import { colors, fonts, labelStyle, radius, space } from '@/theme/tokens';

/** A card about one lens on a side page: the person's own glass beside the heading, the words at full width below. */
export function LensPanel({ lens, glass, label, title, note, surface, children }: {
  lens: LensName;
  /** The number or sign the heading names, when it is not the person's own Life Path or Sun sign. */
  glass?: number | string | null;
  label: string;
  title?: string;
  note?: string;
  surface: string;
  children?: ReactNode;
}) {
  return (
    <View style={[styles.card, { backgroundColor: surface }]}>
      <View style={styles.top}>
        <LensTile lens={lens} glass={glass} width={76} height={112} room={14} />
        <View style={styles.head}>
          <View style={styles.labelRow}>
            <LensIcon lens={lens} size={13} />
            <Text style={styles.label}>{label}</Text>
          </View>
          {title ? <Text accessibilityRole="header" style={styles.title}>{title}</Text> : null}
          {note ? <Text style={styles.note}>{note}</Text> : null}
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: space.md, paddingBottom: space.lg, gap: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  head: { flex: 1, gap: 6 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  label: { ...labelStyle, color: colors.parchmentMuted, flexShrink: 1 },
  title: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 27, color: colors.parchment },
  note: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted },
});
