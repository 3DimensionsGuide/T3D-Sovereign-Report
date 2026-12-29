import { StyleSheet, View } from 'react-native';
import type { ChartResult } from '@/lib/api';
import { CardText, ShareCanvas, ShareFoot } from '@/components/ShareCardParts';
import { Sigil } from '@/components/Sigil';
import { fonts } from '@/theme/tokens';

/** The Sigil nearly edge to edge, with the three facts it is drawn from. It never shows birth date, time, place or last name. */
export function SigilShareCard({ chart, tall, firstName, birthTimeKnown }: { chart: ChartResult; tall: boolean; firstName: string | null; birthTimeKnown: boolean }) {
  const { humanDesign: hd, numerology: num, astrology: astro } = chart;
  const facts = `Life Path ${num.lifePath}, Sun in ${astro.tropicalSun.sign}`;
  const owner = firstName ? `${firstName}’s Sigil` : 'My Sigil';
  return (
    <ShareCanvas tall={tall} label={`${owner}, a drawing made from the chart. ${hd.type}. ${facts}.`}>
      <View style={[styles.art, { top: tall ? 34 : 6 }]}>
        <Sigil chart={chart} birthTimeKnown={birthTimeKnown} size={tall ? 340 : 278} />
      </View>
      <View style={[styles.words, { top: tall ? 402 : 298 }]}>
        <CardText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={[styles.type, !tall && styles.typePost]}>{hd.type}</CardText>
        <CardText style={[styles.facts, !tall && styles.factsPost]}>{facts}</CardText>
        {tall ? <CardText style={styles.line}>No two are alike.</CardText> : null}
      </View>
      <ShareFoot tall={tall} left={owner} />
    </ShareCanvas>
  );
}

const styles = StyleSheet.create({
  art: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  words: { position: 'absolute', left: 18, right: 18, alignItems: 'center', gap: 6 },
  type: { alignSelf: 'stretch', fontFamily: fonts.display, fontSize: 28, lineHeight: 36, textAlign: 'center' },
  typePost: { fontSize: 25, lineHeight: 32 },
  facts: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 24 },
  factsPost: { fontSize: 15, lineHeight: 21 },
  line: { marginTop: 4, fontFamily: fonts.voice, fontSize: 17, lineHeight: 24, color: '#C9C9C6' },
});
