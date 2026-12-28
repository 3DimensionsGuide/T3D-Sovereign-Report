import { StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import { GoldButton } from '@/components/GoldButton';
import { useT3DStore } from '@/store/useT3DStore';
import { useRoomTheme } from '@/theme/RoomTheme';
import { colors, fonts, radius, space } from '@/theme/tokens';

/** A quiet offer to add an email address. It shows only while there is none, and never interrupts anything. */
export function KeepChartCard() {
  const needed = useT3DStore((s) => s.profile !== null && !s.profile.email?.trim());
  const th = useRoomTheme();
  if (!needed) return null;
  return (
    <View style={[styles.card, { backgroundColor: th.surface }]}>
      <Text accessibilityRole="header" style={styles.title}>Keep your chart</Text>
      <Text style={styles.body}>Add your email so you can get your chart back if you change phones.</Text>
      <GoldButton label="Add my email" variant="ghost" onPress={() => router.push('/keep-chart' as Href)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: space.lg, gap: space.sm + 4 },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchmentMuted },
});
