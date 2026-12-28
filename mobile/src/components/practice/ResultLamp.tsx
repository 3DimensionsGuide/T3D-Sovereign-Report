import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, View } from 'react-native';
import { SignalMarker } from '@/components/Lens';
import { COLOR, SHAPE } from '@/components/SignalLamp';
import { success } from '@/lib/haptics';
import { LAMP_WORD } from '@/lib/practiceLamps';
import type { LampState } from '@/lib/triadTypes';
import { colors, fonts, space } from '@/theme/tokens';

/**
 * The result of a decision, under the three lit lamps: the word, its own shape, this decision's title and the sentence
 * that says what it means. It appears once with a soft haptic; with Reduce Motion on it is simply there.
 */
export function ResultLamp({ state, title, text, extra }: { state: LampState; title: string; text: string; extra?: string | null }) {
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let cancelled = false;
    success();
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) fade.setValue(1);
      else Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    });
    return () => {
      cancelled = true;
    };
  }, [fade]);
  return (
    <Animated.View style={[styles.card, { opacity: fade }]} accessibilityLiveRegion="polite">
      <View style={styles.top}>
        <Text accessibilityRole="header" style={[styles.word, { color: COLOR[state] }]}>{LAMP_WORD[state]}</Text>
        <SignalMarker kind={SHAPE[state]} size={28} color={COLOR[state]} />
      </View>
      <Text style={styles.phrase}>{title}</Text>
      <Text style={styles.body}>{text}</Text>
      {extra ? <Text style={styles.small}>{extra}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  word: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 40, lineHeight: 48 },
  phrase: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 28, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  small: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 24, color: colors.parchmentMuted },
});
