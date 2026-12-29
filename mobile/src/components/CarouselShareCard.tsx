import { StyleSheet, View } from 'react-native';
import { LensIcon } from '@/components/Lens';
import { LensTile } from '@/components/OpenerArt';
import { CardText, ShareCanvas, ShareFoot } from '@/components/ShareCardParts';
import { LENSES, slideContent, type CarouselChart, type Lens } from '@/lib/carouselSlides';
import { fonts } from '@/theme/tokens';

interface Props {
  lens: Lens;
  chart: CarouselChart;
  birthTimeKnown: boolean;
  firstName: string | null;
  /** The Birth Number, shown on the Road slide once it has loaded. */
  birthNumber: number | null;
}

/** One slide of three, in the shape Instagram carousels use: a lens's glass, its question and three facts. */
export function CarouselShareCard({ lens, chart, birthTimeKnown, firstName, birthNumber }: Props) {
  const slide = slideContent(lens, chart, birthTimeKnown, birthNumber);
  const place = `${LENSES.indexOf(lens) + 1} of 3`;
  return (
    <ShareCanvas tall={false} label={`${slide.name}. ${slide.question} ${slide.facts.map((f) => `${f.label}: ${f.value}`).join('. ')}. Slide ${place}.`}>
      <View style={styles.glass}><LensTile lens={lens} width={168} height={304} /></View>
      <View style={styles.words}>
        <View style={styles.head}>
          <LensIcon lens={lens} size={13} />
          <CardText style={styles.name}>{slide.name}</CardText>
        </View>
        <CardText style={styles.question}>{slide.question}</CardText>
        <View style={styles.facts}>
          {slide.facts.map((f) => (
            <View key={f.label}>
              <CardText style={styles.label}>{f.label}</CardText>
              <CardText numberOfLines={2} style={styles.value}>{f.value}</CardText>
            </View>
          ))}
        </View>
      </View>
      <ShareFoot tall={false} left={firstName ? `${firstName}’s Triad, ${place}` : `My Triad, ${place}`} />
    </ShareCanvas>
  );
}

const styles = StyleSheet.create({
  glass: { position: 'absolute', left: 18, top: 38 },
  words: { position: 'absolute', left: 202, right: 14, top: 42, height: 296, justifyContent: 'space-between' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  name: { fontFamily: fonts.bodyMedium, fontSize: 14, lineHeight: 19 },
  question: { fontFamily: fonts.voice, fontSize: 19, lineHeight: 25 },
  facts: { gap: 8 },
  label: { fontSize: 12.5, lineHeight: 17, color: '#C9C9C6' },
  value: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 18, lineHeight: 22 },
});
