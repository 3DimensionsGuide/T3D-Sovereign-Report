import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, View } from 'react-native';
import { LENS_TEXT, LensIcon } from '@/components/Lens';
import { buildTimeLordBar } from '@/lib/timeLordBar';
import { colors, fonts, space } from '@/theme/tokens';


const DOT = 14;

interface Props {
  planet: string;
  startYear: number;
  endYear: number;
  yearsRemaining: number;
  next: string | null;
}

/**
 * The Time Lord's years as a bar that fills to where you are, with "You are here" written above it and
 * the next planet written at the end. The fill grows once when it appears, and not at all with Reduce Motion.
 */
export function TimeLordBar({ planet, startYear, endYear, yearsRemaining, next }: Props) {
  const model = buildTimeLordBar(planet, startYear, endYear, yearsRemaining, next);
  const [width, setWidth] = useState(0);
  const [mark, setMark] = useState(0);
  const grow = useRef(new Animated.Value(0)).current;
  const fraction = model?.fraction ?? 0;

  useEffect(() => {
    if (width === 0) return;
    let cancelled = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        grow.setValue(1);
        return;
      }
      grow.setValue(0);
      Animated.timing(grow, { toValue: 1, duration: 900, delay: 100, useNativeDriver: true }).start();
    });
    return () => {
      cancelled = true;
    };
  }, [width, fraction, grow]);

  if (!model) return null;
  const fillX = grow.interpolate({ inputRange: [0, 1], outputRange: [-width, -width * (1 - model.fraction)] });
  // Late in the period the label sits to the left of its dot, so it never runs off the page.
  const late = model.fraction > 0.6;
  const markX = grow.interpolate({ inputRange: [0, 1], outputRange: [0, width * model.fraction - (late ? Math.max(0, mark - DOT) : 0)] });

  return (
    <View style={styles.card} accessible accessibilityRole="image" accessibilityLabel={model.spoken}>
      <Text style={styles.title}>{`${planet}: about ${model.yearsIn} of ${model.total} years in`}</Text>
      <View style={styles.markerRow} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Animated.View onLayout={(e) => setMark(e.nativeEvent.layout.width)} style={[styles.marker, late && styles.markerLate, { transform: [{ translateX: markX }] }]}>
          <LensIcon lens="stoplight" size={DOT} color={LENS_TEXT.stoplight} />
          <Text style={styles.here}>You are here</Text>
        </Animated.View>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width: width || '100%', transform: [{ translateX: fillX }] }]} />
      </View>
      <View style={styles.ends}>
        <Text style={styles.endText}>{startYear}</Text>
        <Text style={styles.endText}>{next ? `${endYear}, then ${next}` : String(endYear)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: space.xs, gap: 8,
  },
  title: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  markerRow: { height: 20 },
  marker: { position: 'absolute', left: -7, top: 0, flexDirection: 'row', alignItems: 'center', gap: 6 },
  markerLate: { flexDirection: 'row-reverse' },
  here: { fontFamily: fonts.bodyBold, fontSize: 13, color: LENS_TEXT.stoplight },
  track: { height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: colors.stoplight, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.stoplight },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  endText: { fontFamily: fonts.body, fontSize: 13, color: colors.parchmentMuted },
});
