import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { PageIcon } from '@/components/PageIcon';
import { DURATION } from '@/lib/motion';
import { useShake } from '@/lib/useShake';
import { colors, fonts } from '@/theme/tokens';

/**
 * The red line that says what to fix. It fades in, shakes once when the problem appears or happens again,
 * and is announced by screen readers. The warning sign means it is a problem without relying on colour.
 */
export function ErrorLine({ text, signal = 0, style }: { text: string; signal?: number; style?: StyleProp<TextStyle> }) {
  const shake = useShake(true, `${text}|${signal}`);
  return (
    <Animated.View entering={FadeIn.duration(DURATION.open)} accessible accessibilityLiveRegion="polite" accessibilityRole="alert" accessibilityLabel={text}>
      <Animated.View style={[styles.row, shake]}>
        <View style={styles.icon}><PageIcon name="warning" size={18} color={colors.danger} /></View>
        <Text style={[styles.text, style]}>{text}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  icon: { paddingTop: 2 },
  text: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.danger },
});
