import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Pressable } from '@/components/Pressable';
import { animateLayout } from '@/lib/motion';
import { colors, fonts, radius, space, TOUCH } from '@/theme/tokens';

/** Where the wheels open when no date has been chosen yet. Never shown as a value. */
const WHEEL_START = new Date(1990, 0, 1, 12, 0);

/**
 * The birth date, starting empty. The old picker opened on Jan 1, 1990, so anyone who tapped straight
 * through got a stranger's reading. Here the row says "Choose a date" until the person picks one; tapping it
 * opens the date wheels under the row, and Done closes them (choosing the date the wheels show).
 */
export function BirthDateField({ value, onChange, maximumDate }: { value: Date | null; onChange: (d: Date) => void; maximumDate: Date }) {
  const [open, setOpen] = useState(false);
  const label = value ? value.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'Choose a date';

  function toggle() {
    animateLayout();
    if (open && !value) onChange(WHEEL_START);
    setOpen(!open);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>Birth date</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={value ? `Birth date, ${label}. Double tap to change.` : 'Birth date, not chosen. Double tap to choose.'}
          accessibilityState={{ expanded: open }}
          onPress={toggle}
          style={({ pressed }) => [styles.pill, open && styles.pillOpen, pressed && styles.pressed]}
        >
          <Text style={[styles.pillText, !value && styles.placeholder]}>{open ? 'Done' : label}</Text>
        </Pressable>
      </View>
      {open ? (
        <DateTimePicker
          value={value ?? WHEEL_START}
          mode="date"
          display="spinner"
          themeVariant="dark"
          maximumDate={maximumDate}
          onValueChange={(_e: unknown, d: Date) => onChange(d)}
          accessibilityLabel="Birth date"
          style={styles.wheels}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.xs },
  row: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  label: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment, flexShrink: 1 },
  pill: {
    minHeight: 48, minWidth: 120, paddingHorizontal: space.md, justifyContent: 'center', alignItems: 'center',
    borderRadius: radius.sm, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surfaceRaised,
  },
  pillOpen: { borderColor: colors.gold },
  pressed: { opacity: 0.8 },
  pillText: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment },
  placeholder: { color: colors.parchmentMuted },
  wheels: { alignSelf: 'stretch' },
});
