import { StyleSheet, Text, View } from 'react-native';
import { GoldButton } from '@/components/GoldButton';
import { firstRunLine } from '@/lib/reveal';
import { useCoachStore } from '@/store/useCoachStore';
import { useT3DStore } from '@/store/useT3DStore';
import { Glass } from '@/components/Glass';
import { colors, fonts, radius, space } from '@/theme/tokens';

/**
 * The first thing on Today for a new person, in place of a tour: one card that says their own Type and
 * Authority and where to look first. It shows once; "Got it" dismisses it, and About can bring it back.
 */
export function FirstRunCard() {
  const hydrated = useCoachStore((s) => s.hydrated);
  const seen = useCoachStore((s) => s.seen);
  const finish = useCoachStore((s) => s.finish);
  const chart = useT3DStore((s) => s.chart);
  const firstName = useT3DStore((s) => s.profile?.firstName?.trim() || null);
  if (!hydrated || seen || !chart) return null;
  return (
    <Glass style={styles.card}>
      {/* A short greeting: the Triad screen just before already showed the chart in full. */}
      <Text accessibilityRole="header" style={styles.title}>{firstName ? `Welcome, ${firstName}` : 'Welcome'}</Text>
      <Text style={styles.lead}>{firstRunLine(chart)}</Text>
      <Text style={styles.body}>
        Start with the signal lamp below and tap a row to open it. A word with a dotted underline explains
        itself when you tap it.
      </Text>
      <GoldButton label="Got it" onPress={finish} />
    </Glass>
  );
}

const styles = StyleSheet.create({
  card: {
    borderColor: colors.goldEdge,
    padding: space.lg, gap: space.md,
  },
  lead: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: colors.parchment },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
});
