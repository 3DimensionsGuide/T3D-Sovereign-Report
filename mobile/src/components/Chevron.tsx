import { useEffect } from 'react';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { DURATION, EASE, isReduceMotion } from '@/lib/motion';
import { colors } from '@/theme/tokens';

/**
 * The chevron on a card that opens in place: it points down when closed and up when open, so it never reads as
 * the › that means "go to another screen". It turns smoothly, or jumps when Reduce Motion is on.
 * It is drawn, not typed: a turned › came out as a short, squashed mark on iPhone. The style's text size, colour
 * and width still set how big it is, so it sits where a letter would.
 */
export function Chevron({ open, style }: { open: boolean; style?: StyleProp<TextStyle> }) {
  const turn = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    turn.value = isReduceMotion() ? (open ? 1 : 0) : withTiming(open ? 1 : 0, { duration: DURATION.open, easing: EASE });
  }, [open, turn]);
  const animated = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 180}deg` }] }));
  const { fontSize = 20, color = colors.parchmentMuted, lineHeight, width, marginTop, marginLeft } = StyleSheet.flatten(style) ?? {};
  const size = Math.round(fontSize * 0.8);
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.base, { width: width ?? size, height: lineHeight ?? size + 4, marginTop, marginLeft }, animated]}
    >
      <Svg width={size} height={size} viewBox="0 0 16 16">
        <Path d="M3 5.75 L8 10.75 L13 5.75" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ base: { alignItems: 'center', justifyContent: 'center' } });
