import { StyleSheet, Text, View } from 'react-native';
import { COLOR, SHAPE, WORD } from '@/components/SignalLamp';
import { SignalMarker } from '@/components/Lens';
import { CHECK_LABEL, CHECKS, GLASS_WIDTH, LAMP_CENTER, LABEL_HEIGHT, type Lamps } from '@/lib/checkGlass';
import { colors, fonts } from '@/theme/tokens';

/**
 * The words under the glass: each check's name, then its step, "Now", or the lamp its answer lit, as a shape and a
 * word. Without `current` (a saved decision, or nothing being decided) there are no steps to show.
 */
export function CheckLabels({ lamps, current, width, spoken }: { lamps: Lamps; current?: number; width: number; spoken: string }) {
  const scale = width / GLASS_WIDTH;
  return (
    <View accessible accessibilityLabel={spoken} style={styles.row}>
      {CHECKS.map((k, i) => {
        const lamp = lamps[k];
        return (
          <View key={k} style={[styles.label, { left: LAMP_CENTER[k] * scale - WIDTH / 2 }]}>
            <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.name}>{CHECK_LABEL[k]}</Text>
            {lamp ? (
              <View style={styles.word}>
                <SignalMarker kind={SHAPE[lamp]} size={14} color={COLOR[lamp]} />
                <Text maxFontSizeMultiplier={1.2} style={styles.wordText}>{WORD[lamp]}</Text>
              </View>
            ) : current === undefined ? null : i === current ? (
              <View style={[styles.word, styles.now]}><Text maxFontSizeMultiplier={1.2} style={styles.wordText}>Now</Text></View>
            ) : (
              <Text maxFontSizeMultiplier={1.2} style={styles.step}>{`Step ${i + 1}`}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
}

const WIDTH = 112;

const styles = StyleSheet.create({
  row: { height: LABEL_HEIGHT },
  label: { position: 'absolute', width: WIDTH, alignItems: 'center' },
  name: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, color: colors.parchment },
  word: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 24, paddingHorizontal: 10, borderRadius: 12 },
  now: { backgroundColor: colors.picked },
  wordText: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21, color: colors.parchment },
  step: { fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: colors.parchmentMuted },
});
