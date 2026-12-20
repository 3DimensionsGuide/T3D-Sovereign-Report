import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Pressable } from '@/components/Pressable';
import { animateLayout } from '@/lib/motion';
import { colors, fonts, radius, space, TOUCH } from '@/theme/tokens';

/** Where the wheels open when nothing has been chosen yet. Never shown as a value. */
const WHEEL_START = new Date(1990, 0, 1, 12, 0);

interface WheelProps {
  mode: 'date' | 'time';
  label: string;
  placeholder: string;
  value: Date | null;
  onChange: (d: Date) => void;
  format: (d: Date) => string;
  maximumDate?: Date;
}

/**
 * A row with a label and a button that shows the value or a placeholder. Tapping the button opens the
 * wheels under the row, and Done closes them, choosing what the wheels show. One look for the birth date and
 * the birth time, in place of the stock gray pills.
 */
function WheelField({ mode, label, placeholder, value, onChange, format, maximumDate }: WheelProps) {
  const [open, setOpen] = useState(false);
  const shown = value ? format(value) : placeholder;

  function toggle() {
    animateLayout();
    if (open && !value) onChange(WHEEL_START);
    setOpen(!open);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={value ? `${label}, ${shown}. Double tap to change.` : `${label}, not chosen. Double tap to choose.`}
          accessibilityState={{ expanded: open }}
          onPress={toggle}
          style={({ pressed }) => [styles.pill, open && styles.pillOpen, pressed && styles.pressed]}
        >
          <Text style={[styles.pillText, !value && styles.placeholder]}>{open ? 'Done' : shown}</Text>
        </Pressable>
      </View>
      {open ? (
        <DateTimePicker
          value={value ?? WHEEL_START}
          mode={mode}
          display="spinner"
          themeVariant="dark"
          maximumDate={maximumDate}
          onValueChange={(_e: unknown, d: Date) => onChange(d)}
          accessibilityLabel={label}
          style={styles.wheels}
        />
      ) : null}
    </View>
  );
}

/**
 * The birth date, starting empty. The old picker opened on Jan 1, 1990, so anyone who tapped straight
 * through got a stranger's reading. Here the row says "Choose a date" until the person picks one.
 */
export function BirthDateField({ value, onChange, maximumDate }: { value: Date | null; onChange: (d: Date) => void; maximumDate: Date }) {
  return (
    <WheelField
      mode="date"
      label="Birth date"
      placeholder="Choose a date"
      value={value}
      onChange={onChange}
      maximumDate={maximumDate}
      format={(d) => d.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
    />
  );
}

/** The birth time, in the same style as the date, starting empty until the person picks one. */
export function BirthTimeField({ value, onChange }: { value: Date | null; onChange: (d: Date) => void }) {
  return (
    <WheelField
      mode="time"
      label="Birth time"
      placeholder="Choose a time"
      value={value}
      onChange={onChange}
      format={(d) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
    />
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
