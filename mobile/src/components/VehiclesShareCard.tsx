import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Merkabah } from '@/components/Merkabah';
import { CardText, ShareCanvas, ShareFoot } from '@/components/ShareCardParts';
import { fonts, themes } from '@/theme/tokens';

const STAR: number = require('../../assets/images/share/star.webp');
type Vehicle = { type: string; authority: string };
const authorityName = (a: string) => (/authority/i.test(a) ? a : `${a} Authority`);

/** The two vehicles as one glass star. It never shows birth date, time, place or last name. */
export function VehiclesShareCard({ earthly, cosmic, tall, firstName }: { earthly: Vehicle; cosmic: Vehicle; tall: boolean; firstName: string | null }) {
  const title = firstName ? `${firstName}’s two vehicles` : 'My two vehicles';
  const side = (name: 'Earthly' | 'Cosmic', v: Vehicle) => (
    <View style={styles.side}>
      <View style={styles.head}>
        <Merkabah size={tall ? 15 : 13} only={name === 'Earthly' ? 'earthly' : 'cosmic'} />
        <CardText style={[styles.name, !tall && styles.namePost]}>{name}</CardText>
      </View>
      <CardText numberOfLines={2} style={[styles.type, !tall && styles.typePost]}>{v.type}</CardText>
      {tall ? <CardText style={styles.authority}>{authorityName(v.authority)}</CardText> : null}
    </View>
  );
  return (
    <ShareCanvas tall={tall} color={themes.chart.surface} label={`${title}. Earthly: ${earthly.type}, ${authorityName(earthly.authority)}. Cosmic: ${cosmic.type}, ${authorityName(cosmic.authority)}.`}>
      <Image source={STAR} style={tall ? styles.star : styles.starPost} contentFit="fill" />
      <View style={[styles.words, { top: tall ? 384 : 272 }]}>
        <CardText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.title, !tall && styles.titlePost]}>{title}</CardText>
        <View style={styles.sides}>{side('Earthly', earthly)}{side('Cosmic', cosmic)}</View>
      </View>
      <ShareFoot tall={tall} left="The 3 Dimensions" />
    </ShareCanvas>
  );
}

const styles = StyleSheet.create({
  star: { position: 'absolute', left: 0, top: 4, width: 340, height: 380 },
  starPost: { position: 'absolute', left: 42, top: -8, width: 256, height: 286 },
  words: { position: 'absolute', left: 18, right: 18, gap: 10 },
  title: { fontFamily: fonts.display, fontSize: 29, lineHeight: 37, textAlign: 'center' },
  titlePost: { fontSize: 24, lineHeight: 30 },
  sides: { flexDirection: 'row', gap: 12 },
  side: { flex: 1, alignItems: 'center', gap: 3 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 19 },
  namePost: { fontSize: 12.5, lineHeight: 16 },
  type: { fontFamily: fonts.display, fontSize: 19, lineHeight: 24, textAlign: 'center' },
  typePost: { fontSize: 16, lineHeight: 20 },
  authority: { fontSize: 13, lineHeight: 18, color: '#C9C9C6', textAlign: 'center' },
});
