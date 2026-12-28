import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { GLASS_HEIGHT, GLASS_WIDTH, LABEL_HEIGHT, LIGHT_DELAY_MS } from '@/lib/checkGlass';
import { useReduceMotion } from '@/lib/motion';
import { ROD, ROD_CENTER, spokenWeek, THIRDS, type Week } from '@/lib/weekGlass';
import { colors, fonts } from '@/theme/tokens';

const DARK_RODS: number = require('../../../assets/images/week/dark.webp');
/** Each rod's bottom, middle and top third. Laid one over the other, they add up to a full rod. */
const LIGHT: readonly (readonly number[])[] = [
  [require('../../../assets/images/week/rod1-1.webp'), require('../../../assets/images/week/rod1-2.webp'), require('../../../assets/images/week/rod1-3.webp')],
  [require('../../../assets/images/week/rod2-1.webp'), require('../../../assets/images/week/rod2-2.webp'), require('../../../assets/images/week/rod2-3.webp')],
  [require('../../../assets/images/week/rod3-1.webp'), require('../../../assets/images/week/rod3-2.webp'), require('../../../assets/images/week/rod3-3.webp')],
  [require('../../../assets/images/week/rod4-1.webp'), require('../../../assets/images/week/rod4-2.webp'), require('../../../assets/images/week/rod4-3.webp')],
  [require('../../../assets/images/week/rod5-1.webp'), require('../../../assets/images/week/rod5-2.webp'), require('../../../assets/images/week/rod5-3.webp')],
  [require('../../../assets/images/week/rod6-1.webp'), require('../../../assets/images/week/rod6-2.webp'), require('../../../assets/images/week/rod6-3.webp')],
  [require('../../../assets/images/week/rod7-1.webp'), require('../../../assets/images/week/rod7-2.webp'), require('../../../assets/images/week/rod7-3.webp')],
];

/** One third of a rod. It rises into place when a check-in is marked, and fades if that is undone. */
function Third({ source, on, reduce }: { source: number; on: boolean; reduce: boolean }) {
  const light = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    if (reduce) light.value = on ? 1 : 0;
    else if (on) light.value = withDelay(LIGHT_DELAY_MS, withTiming(1, { duration: 760, easing: Easing.out(Easing.cubic) }));
    else light.value = withTiming(0, { duration: 260 });
  }, [on, reduce, light]);
  const lit = useAnimatedStyle(() => ({ opacity: light.value }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, lit]}>
      <Image source={source} style={StyleSheet.absoluteFill} contentFit="fill" />
    </Animated.View>
  );
}

/** The seven rods. Decorative: the labels under them carry the week in words. */
export function WeekRods({ week, width }: { week: Week; width: number }) {
  const reduce = useReduceMotion();
  const scale = width / GLASS_WIDTH;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width, height: GLASS_HEIGHT * scale }}>
      <Image source={DARK_RODS} style={StyleSheet.absoluteFill} contentFit="fill" />
      {ROD_CENTER.map((x, i) => (
        <View key={x} style={[styles.rod, { left: (x - ROD.width / 2) * scale, top: ROD.top * scale, width: ROD.width * scale, height: ROD.height * scale }]}>
          {THIRDS.map((t) => <Third key={t} source={LIGHT[i]![t - 1]!} on={week.fills[i]! >= t} reduce={reduce} />)}
        </View>
      ))}
    </View>
  );
}

/** The day numbers under the rods, with today's picked out. */
export function WeekLabels({ week, width }: { week: Week; width: number }) {
  const scale = width / GLASS_WIDTH;
  return (
    <View accessible accessibilityLabel={spokenWeek(week)} style={styles.row}>
      {ROD_CENTER.map((x, i) => (
        <View key={x} style={[styles.label, { left: x * scale - LABEL / 2 }]}>
          <View style={[styles.pill, i === week.today && styles.today]}>
            <Text maxFontSizeMultiplier={1.2} style={[styles.day, i === week.today && styles.todayText]}>{i + 1}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const LABEL = 44;

const styles = StyleSheet.create({
  rod: { position: 'absolute' },
  row: { height: LABEL_HEIGHT, justifyContent: 'center' },
  label: { position: 'absolute', top: 8, width: LABEL, alignItems: 'center' },
  pill: { minWidth: 32, minHeight: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  today: { backgroundColor: colors.picked },
  day: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted },
  todayText: { fontFamily: fonts.bodyBold, color: colors.parchment },
});
