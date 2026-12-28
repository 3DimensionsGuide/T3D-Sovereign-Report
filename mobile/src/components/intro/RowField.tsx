import type { ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fonts, radius, space, TOUCH } from '@/theme/tokens';

/** Rows that belong together, on one soft card with a fine line between them, as in iPhone's own forms. */
export function RowGroup({ children }: { children: ReactNode }) {
  return <View style={styles.group}>{children}</View>;
}

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  /** Not the first row, so it carries the line above it. */
  rule?: boolean;
  right?: ReactNode;
}

export function RowField({ label, rule = false, right, ...input }: Props) {
  return (
    <View style={[styles.row, rule && styles.rule]}>
      <Text maxFontSizeMultiplier={1.4} style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="rgba(245,245,243,0.5)"
        selectionColor={colors.parchment}
        keyboardAppearance="dark"
        maxFontSizeMultiplier={1.4}
        {...input}
        style={styles.input}
      />
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { borderRadius: radius.md, backgroundColor: colors.surface, overflow: 'hidden' },
  row: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md },
  rule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  label: { minWidth: 62, fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted },
  input: { flex: 1, minHeight: TOUCH, fontFamily: fonts.body, fontSize: 17, color: colors.parchment },
});
