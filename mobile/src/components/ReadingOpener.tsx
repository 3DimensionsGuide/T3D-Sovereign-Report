import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LensIcon, type LensName } from '@/components/Lens';
import { curlyQuotes, firstSentence, keepEnd } from '@/lib/copyText';
import { LIFE_PATH_NAME, lifePathLabel, openerLayout, SIGN_LINE, titleSize, TYPE_LINE } from '@/lib/opener';
import { useNumerology } from '@/lib/useNumerology';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, fonts, guidance, space } from '@/theme/tokens';

const SYSTEM: Record<LensName, string> = {
  vehicle: 'The Vehicle, Human Design',
  road: 'The Road, Numerology',
  stoplight: 'The Stoplight, Astrology',
};

/** What each reading is called for this person: a small line above, its name, and one sentence. */
export function useOpenerWords(lens: LensName): { eyebrow: string; title: string; line: string } | null {
  const chart = useT3DStore((s) => s.chart);
  const road = useNumerology(chart?.leadId).data?.lifePath;
  if (!chart) return null;
  const type = chart.humanDesign.type;
  const path = chart.numerology.lifePath;
  const sign = chart.astrology.tropicalSun.sign;
  return {
    vehicle: { eyebrow: 'Your Type', title: type, line: TYPE_LINE[type] ?? '' },
    road: {
      eyebrow: lifePathLabel(path, road?.display),
      title: LIFE_PATH_NAME[path] ?? `Life Path ${path}`,
      // The first sentence of their own reading, once it has loaded.
      line: road?.content ? firstSentence(road.content.plain)[0] : '',
    },
    stoplight: { eyebrow: 'Your Sun sign', title: sign, line: SIGN_LINE[sign] ?? '' },
  }[lens];
}

/**
 * The words under the glass: what this is, its name set very large, and one line. The glass itself is drawn
 * behind the page (OpenerArt); this keeps the room for it.
 */
export function ReadingOpener({ lens }: { lens: LensName }) {
  const words = useOpenerWords(lens);
  const { width, height } = useWindowDimensions();
  const top = useSafeAreaInsets().top;
  if (!words) return null;
  const { textTop, textRoom, short } = openerLayout(width, height);
  const room = width - space.lg * 2;
  const size = titleSize(words.title, room, short);

  return (
    <View style={{ paddingTop: Math.max(0, textTop - top - space.lg) }}>
      <View style={[styles.words, { minHeight: textRoom }]}>
        <View style={styles.eyebrowRow} accessible accessibilityLabel={`${SYSTEM[lens]}. ${words.eyebrow}.`}>
          <LensIcon lens={lens} size={14} />
          <Text maxFontSizeMultiplier={1.3} style={styles.eyebrow}>{words.eyebrow}</Text>
        </View>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1} style={[styles.title, size === 72 ? styles.t72 : size === 60 ? styles.t60 : styles.t46]}>
          {words.title}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={[styles.line, short && styles.lineShort]}>{keepEnd(curlyQuotes(words.line))}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  words: { justifyContent: 'center', gap: space.sm },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrow: { fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.parchment, opacity: 0.85 },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], color: colors.parchment },
  t72: { fontSize: 72, lineHeight: 78, letterSpacing: -1.6 },
  t60: { fontSize: 60, lineHeight: 66, letterSpacing: -1.4 },
  t46: { fontSize: 46, lineHeight: 50, letterSpacing: -1.1 },
  line: { ...guidance, fontSize: 20, lineHeight: 28, color: colors.parchment },
  lineShort: { fontSize: 17, lineHeight: 25 },
});
