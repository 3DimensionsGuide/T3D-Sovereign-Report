import { useEffect, useId, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, cancelAnimation, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useReduceMotion } from '@/lib/motion';
import { CLEAR, DARK, DARK_SIZE, OPENING, openingCenter, openingScale } from '@/lib/roomOpening';
import { colors } from '@/theme/tokens';

/**
 * Opens each tab from the middle of its picture. It lies above the pages and under the tab bar, and it never touches
 * the pages themselves: an earlier fade that did left some tabs black.
 *
 * The dark is drawn once and then waits, hidden and already stretched, so changing tabs draws nothing new. It is
 * shown in the same moment as the new page, so the page is never seen uncovered first. Nothing plays on the first
 * page or with Reduce Motion.
 */
export function RoomOpening({ tab }: { tab: string }) {
  const reduce = useReduceMotion();
  const { width, height } = useWindowDimensions();
  const insetTop = useSafeAreaInsets().top;
  const id = `room${useId().replace(/\W/g, '')}`;
  const [shown, setShown] = useState(tab);
  const [turn, setTurn] = useState(0);
  const [finished, setFinished] = useState(0);
  if (tab !== shown) {
    setShown(tab);
    setTurn(turn + 1);
  }
  const on = turn !== finished && !reduce;
  const open = useSharedValue(0);
  const { x, y } = openingCenter(tab, width, insetTop);
  const { from, to } = openingScale(width, height, insetTop);

  useEffect(() => {
    if (turn === 0) return undefined;
    cancelAnimation(open);
    open.value = 0;
    // Two frames later the new page is up, so the movement starts smoothly instead of catching up.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        open.value = withTiming(1, { duration: OPENING.ms, easing: Easing.out(Easing.quad) });
      });
    });
    const hide = setTimeout(() => setFinished(turn), OPENING.removeAfterMs);
    // Once hidden, it closes again ready for the next tab.
    const ready = setTimeout(() => { open.value = 0; }, OPENING.removeAfterMs + 150);
    return () => { cancelAnimationFrame(frame); clearTimeout(hide); clearTimeout(ready); };
  }, [turn, open]);

  const move = useAnimatedStyle(() => ({
    opacity: interpolate(open.value, [0, 0.8, 1], [1, 1, 0]),
    // Grows by the same share each moment, so the edge travels evenly instead of jumping at the start.
    transform: [{ scale: from * Math.pow(to / from, open.value) }],
  }));

  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.fill, { opacity: on ? 1 : 0 }]}>
      <View style={[styles.dark, { left: x - DARK_SIZE / 2, top: y - DARK_SIZE / 2 }]}>
        <Animated.View style={move}>
          <Svg width={DARK_SIZE} height={DARK_SIZE}>
            <Defs>
              <RadialGradient id={id} cx="50%" cy="50%" r="50%">
                <Stop offset={CLEAR} stopColor={colors.obsidian} stopOpacity={0} />
                <Stop offset={(CLEAR + DARK) / 2} stopColor={colors.obsidian} stopOpacity={0.62} />
                <Stop offset={DARK} stopColor={colors.obsidian} stopOpacity={1} />
              </RadialGradient>
            </Defs>
            <Rect width={DARK_SIZE} height={DARK_SIZE} fill={`url(#${id})`} />
          </Svg>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  dark: { position: 'absolute', width: DARK_SIZE, height: DARK_SIZE },
});
