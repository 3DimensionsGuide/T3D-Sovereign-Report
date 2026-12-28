import { StyleSheet, Text } from 'react-native';
import { router, type Href } from 'expo-router';
import { Pressable } from '@/components/Pressable';
import { select } from '@/lib/haptics';
import { colors, fonts, TOUCH } from '@/theme/tokens';

/** A quiet link to a matching place on another tab. Gold is kept for the main button on a page. */
export function RoomLink({ label, spoken, to, params }: {
  label: string;
  /** For VoiceOver, when the words on screen lean on what is around them. */
  spoken?: string;
  to: '/chart' | '/practice';
  params: Record<string, string>;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={spoken ?? label}
      onPress={() => {
        select();
        router.push({ pathname: to, params: { ...params, t: String(Date.now()) } } as unknown as Href);
      }}
      style={({ pressed }) => [styles.link, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.text}>{label} ›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: TOUCH, justifyContent: 'center', alignSelf: 'flex-start' },
  text: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21, color: colors.parchment },
});
