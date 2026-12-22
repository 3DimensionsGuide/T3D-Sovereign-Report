import { StyleSheet, Text, View } from 'react-native';
import { BarFade } from '@/components/BarFade';
import { Pressable } from '@/components/Pressable';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, space, TOUCH, themes } from '@/theme/tokens';

const T = themes.timeline;

/**
 * Pinned under the status bar while you read down the Timeline: names the month you are in and,
 * once you have scrolled well past the start, offers a way back to today.
 */
export function TimelinePinBar({ month, detail, onJumpToday }: { month: string | null; detail: string | null; onJumpToday: (() => void) | null }) {
  const top = useSafeAreaInsets().top;
  return (
    <View pointerEvents="box-none" style={[styles.bar, { top }]}>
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
    position: 'absolute', left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', gap: space.md,
    paddingVertical: 6, paddingHorizontal: space.md, minHeight: TOUCH,
    // Full width with only a bottom line: rounded corners and side borders ran off the screen edges.
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: T.edge,
    backgroundColor: T.surface,
  },
  // The text column is as tall as the Jump button, so the bar keeps one height whether or not the button shows.
  text: { flex: 1, gap: 1, minHeight: TOUCH, justifyContent: 'center' },
  month: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 17, lineHeight: 22, color: colors.parchment },
  detail: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.parchmentMuted },
  jump: {
    minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: space.md,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.gold,
  },
  jumpText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.gold },
});
