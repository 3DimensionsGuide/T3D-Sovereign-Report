import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Animated from 'react-native-reanimated';
import { ErrorLine } from '@/components/ErrorLine';
import { useShake } from '@/lib/useShake';
import { colors, fonts, radius, TOUCH } from '@/theme/tokens';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  /** Change this number to shake the field again when the same error happens twice. */
  shakeSignal?: number;
  /** Plain line under the field saying why it is asked. Shown under the input, and spoken
   *  with it as an accessibility hint — a reason only sighted people get is half a reason. */
  why?: string;
}

/** Labeled text input with a gold focus ring and a spoken-aloud error line. */
export function Field({ label, error, why, shakeSignal = 0, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);
  const shake = useShake(!!error, `${error ?? ''}|${shakeSignal}`);
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Animated.View style={shake}>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={why}
        placeholderTextColor="rgba(245,245,243,0.45)"
        selectionColor={colors.parchment}
        keyboardAppearance="dark"
        {...inputProps}
        onFocus={(event) => {
          setFocused(true);
          inputProps.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          inputProps.onBlur?.(event);
        }}
        style={[styles.input, focused && styles.focused, !!error && styles.errored]}
      />
      </Animated.View>
      {error ? (
        <ErrorLine text={error} signal={shakeSignal} style={styles.error} />
      ) : why ? (
        <Text style={styles.why}>{why}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 13, letterSpacing: 0.3, color: colors.parchmentMuted },
  input: {
    minHeight: TOUCH,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors.charcoal,
    paddingHorizontal: 16,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.parchment,
  },
  focused: { borderColor: colors.parchment },
  errored: { borderColor: colors.danger },
  error: { fontFamily: fonts.body, fontSize: 15, color: colors.danger },
  why: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
});
