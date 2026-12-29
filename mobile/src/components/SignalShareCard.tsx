import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { LAMP_LIT } from '@/components/LampArt';
import { CardText, ShareCanvas, ShareFoot } from '@/components/ShareCardParts';
import { PHRASE, WORD } from '@/components/SignalLamp';
import { signalLine } from '@/lib/shareCards';
import type { DailySignal, TriadToday } from '@/lib/triadTypes';
import { colors, fonts } from '@/theme/tokens';

/** Today's signal: the lit lamp, one word, and what set it. It never shows birth date, time, place or last name. */
export function SignalShareCard({ data, signal, tall, firstName }: { data: TriadToday; signal: DailySignal; tall: boolean; firstName: string | null }) {
  const { state } = signal.overall;
  const line = signalLine(data);
  const date = new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
  return (
    <ShareCanvas tall={tall} label={`Today's signal: ${WORD[state]}. ${PHRASE[state]}.${tall && line ? ` ${line}.` : ''} ${date}.`}>
      <Image source={LAMP_LIT[state]} style={[styles.lamp, { top: tall ? 0 : -66 }]} contentFit="fill" />
      <View style={[styles.words, { top: tall ? 350 : 278 }]}>
        <CardText numberOfLines={1} style={[styles.word, !tall && styles.wordPost]}>{WORD[state]}</CardText>
        <CardText style={[styles.phrase, !tall && styles.phrasePost]}>{PHRASE[state]}</CardText>
        {tall && line ? <CardText numberOfLines={2} style={styles.line}>{line}</CardText> : null}
      </View>
      <ShareFoot tall={tall} left={firstName ? `${firstName}, ${date}` : date} />
    </ShareCanvas>
  );
}

const styles = StyleSheet.create({
  // The picture is 390 x 430, the same one Today opens with.
  lamp: { position: 'absolute', left: 0, width: 340, height: 375 },
  words: { position: 'absolute', left: 20, right: 20, alignItems: 'center' },
  word: { fontFamily: fonts.display, fontSize: 100, lineHeight: 112, letterSpacing: -2.4, color: colors.parchment, textAlign: 'center' },
  wordPost: { fontSize: 74, lineHeight: 84, letterSpacing: -1.8 },
  phrase: { fontFamily: fonts.bodyMedium, fontSize: 19, lineHeight: 26, textAlign: 'center' },
  phrasePost: { fontSize: 16, lineHeight: 22 },
  line: { marginTop: 8, fontFamily: fonts.voice, fontSize: 17, lineHeight: 24, color: '#C9C9C6', textAlign: 'center' },
});
