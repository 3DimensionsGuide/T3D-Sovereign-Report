import { StyleSheet, View } from 'react-native';
import { formatLongitude, type ChartResult } from '@/lib/api';
import { LensIcon, type LensName } from '@/components/Lens';
import { LensTile } from '@/components/OpenerArt';
import { CardText, ShareCanvas, ShareFoot } from '@/components/ShareCardParts';
import { colors, fonts, themes } from '@/theme/tokens';

const signOf = (longitude: number) => formatLongitude(longitude).split(' ').pop() ?? '';

/**
 * The whole Triad: the person's own bodygraph, Life Path and Sun sign in glass, each beside its name. It never shows
 * birth date, time, place or last name.
 */
export function TriadShareCard({ chart, tall, firstName, birthTimeKnown }: { chart: ChartResult; tall: boolean; firstName: string | null; birthTimeKnown: boolean }) {
  const { humanDesign: hd, numerology: num, astrology: astro } = chart;
  const profile = hd.profile.match(/\d\/\d/)?.[0] ?? hd.profile;
  const title = firstName ? `${firstName}’s Triad` : 'My Triad';
  const rows: { lens: LensName; name: string; main: string; sub: string | null }[] = [
    { lens: 'vehicle', name: 'The Vehicle', main: hd.type, sub: `${hd.authority} Authority, ${profile}` },
    { lens: 'road', name: 'The Road', main: `Life Path ${num.lifePath}`, sub: `Destiny ${num.destiny}` },
    { lens: 'stoplight', name: 'The Stoplight', main: `Sun in ${astro.tropicalSun.sign}`, sub: birthTimeKnown ? `Moon in ${astro.tropicalMoon.sign}\n${signOf(astro.tropicalAscendant)} Rising` : null },
  ];
  const tile = tall ? { width: 116, height: 132 } : { width: 92, height: 98 };
  return (
    <ShareCanvas tall={tall} label={`${title}. ${rows.map((r) => `${r.name}: ${r.main}${r.sub ? `, ${r.sub.replace('\n', ', ')}` : ''}`).join('. ')}.`}>
      <CardText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.title, tall ? styles.titleTall : styles.titlePost]}>{title}</CardText>
      <View style={[styles.rows, tall ? styles.rowsTall : styles.rowsPost]}>
        {rows.map((r) => (
          <View key={r.lens} style={styles.row}>
            <LensTile lens={r.lens} {...tile} />
            <View style={styles.words}>
              <View style={styles.head}>
                <LensIcon lens={r.lens} size={11} />
                <CardText style={styles.name}>{r.name}</CardText>
              </View>
              <CardText numberOfLines={2} style={[styles.main, !tall && styles.mainPost]}>{r.main}</CardText>
              {r.sub ? <CardText numberOfLines={2} style={styles.sub}>{r.sub}</CardText> : null}
            </View>
          </View>
        ))}
      </View>
      <ShareFoot tall={tall} left="The 3 Dimensions" />
    </ShareCanvas>
  );
}

const styles = StyleSheet.create({
  title: { position: 'absolute', left: 20, right: 20, fontFamily: fonts.display, textAlign: 'center' },
  titleTall: { top: 34, fontSize: 32, lineHeight: 40 },
  titlePost: { top: 14, fontSize: 25, lineHeight: 32 },
  rows: { position: 'absolute', left: 16, right: 16 },
  rowsTall: { top: 92, gap: 10 },
  rowsPost: { top: 56, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingRight: 12, borderRadius: 20, backgroundColor: themes.chart.surface, overflow: 'hidden' },
  words: { flex: 1, gap: 3 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 13, lineHeight: 18, color: '#C9C9C6' },
  main: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 21, lineHeight: 26, color: colors.parchment },
  mainPost: { fontSize: 18, lineHeight: 22 },
  sub: { fontSize: 13, lineHeight: 18, color: '#C9C9C6' },
});
