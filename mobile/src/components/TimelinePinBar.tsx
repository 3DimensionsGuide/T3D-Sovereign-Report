import { StyleSheet, Text, View } from 'react-native';
import { BarFade } from '@/components/BarFade';
import { Pressable } from '@/components/Pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, space, TOUCH, themes } from '@/theme/tokens';

const T = themes.timeline;

/**
 * Pinned at the top while you read down the Timeline: names the month you are in and,
 * once you have scrolled well past the start, offers a way back to today.
 */
export function TimelinePinBar({ month, detail, onJumpToday }: { month: string | null; detail: string | null; onJumpToday: (() => void) | null }) {
  const top = useSafeAreaInsets().top;
  return (
    <View pointerEvents="box-none" style={[styles.bar, { paddingTop: top + 6 }]}>
      <View style={styles.text} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Text style={styles.month} numberOfLines={1} maxFontSizeMultiplier={1.2}>{month ?? 'Timeline'}</Text>
        {detail ? <Text style={styles.detail} numberOfLines={1} maxFontSizeMultiplier={1.2}>{detail}</Text> : null}
      </View>
      {onJumpToday ? (
        <Pressable
          onPress={onJumpToday}
          accessibilityRole="button"
          accessibilityLabel="Jump to today"
          style={({ pressed }) => [styles.jump, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.jumpText}>Jump to today</Text>
        </Pressable>
      ) : null}
      <BarFade color={T.surface} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    // From the very top of the phone, like the bar in Readings, so the clock sits on the same color.
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', gap: space.md,
    paddingBottom: 6, paddingHorizontal: space.lg, minHeight: TOUCH,
    backgroundColor: T.surface,
  },
  // The text column is as tall as the Jump button, so the bar keeps one height whether or not the button shows.
  text: { flex: 1, gap: 1, minHeight: TOUCH, justifyContent: 'center' },
  month: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 22, color: colors.parchment },
  detail: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.parchmentMuted },
  jump: {
    minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.picked,
  },
  jumpText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment },
});
