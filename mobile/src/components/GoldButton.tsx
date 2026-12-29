import { useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, TOUCH } from '@/theme/tokens';
import { Mark } from '@/components/Mark';
import { tap } from '@/lib/haptics';

interface Props {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** "main" is the one solid ivory button on a screen; "ghost" is the quiet soft-white version for secondary actions. */
  variant?: 'main' | 'ghost';
  /**
   * For a button in a narrow column (two side by side). Keeps the word on one line, shrinking it a little
   * with large text sizes instead of breaking it mid-word.
   */
  fit?: boolean;
  /** A tick before the words, or the "go on" mark after them. */
  mark?: 'check' | 'next';
}

export function GoldButton({ label, onPress, loading = false, disabled = false, variant = 'main', fit = false, mark }: Props) {
  const scale = useRef(new Animated.Value(1)).current;
  const inactive = disabled || loading;
  const ghost = variant === 'ghost';
  const resting = disabled && !loading && !ghost; // a clearly unavailable main button, not a faded one

  const text = [styles.label, ghost && styles.ghostLabel, resting && styles.restingLabel];

  const animateTo = (value: number) =>
    Animated.spring(scale, { toValue: value, speed: 40, bounciness: value < 1 ? 0 : 8, useNativeDriver: true }).start();

  const words = (
    <Text
      numberOfLines={fit ? 1 : undefined}
      adjustsFontSizeToFit={fit}
      minimumFontScale={0.7}
      style={[text, mark && styles.shrink]}
    >
      {label}
    </Text>
  );

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: inactive, busy: loading }}
        disabled={inactive}
        onPress={() => {
          tap();
          onPress();
        }}
        onPressIn={() => animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        style={[
          styles.base,
          ghost ? styles.ghost : styles.main,
          resting ? styles.resting : inactive && styles.inactive,
          fit && styles.fit,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={ghost ? colors.parchment : colors.obsidian} />
        ) : mark ? (
          <View style={styles.words}>
            {mark === 'check' ? <Mark name="check" style={text} /> : null}
            {words}
            {mark === 'next' ? <Mark name="next" style={text} /> : null}
          </View>
        ) : words}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: TOUCH,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    // Room above and below when a long label or large text takes two lines.
    paddingVertical: 12,
  },
  words: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  shrink: { flexShrink: 1 },
  fit: { paddingHorizontal: 12 },
  main: { backgroundColor: colors.action },
  ghost: { backgroundColor: colors.quiet },
  resting: { backgroundColor: colors.quiet },
  restingLabel: { color: colors.parchmentMuted },
  inactive: { opacity: 0.55 },
  label: { fontFamily: fonts.bodyBold, fontSize: 17, letterSpacing: 0.3, color: colors.obsidian, textAlign: 'center' },
  ghostLabel: { color: colors.parchment },
});
