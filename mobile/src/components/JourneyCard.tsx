import { useEffect, useState } from 'react';
import { Mark } from '@/components/Mark';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { router, type Href } from 'expo-router';
import { Glass } from '@/components/Glass';
import { Pressable } from '@/components/Pressable';
import { dayOf, doneSuffix, journeyHint, journeyView, stepSpoken } from '@/lib/journey';
import { useReduceMotion } from '@/lib/motion';
import { usePremium } from '@/lib/usePremium';
import { localDateString } from '@/lib/useTimeline';
import { useJourneyStore } from '@/store/useJourneyStore';
import { usePartnerStore } from '@/store/usePartnerStore';
import { usePracticeStore } from '@/store/usePracticeStore';
import { colors, fonts, space } from '@/theme/tokens';

/** The first-week plan as it stands today. The card and Today both read it, so they always agree. */
function useJourneyView() {
  const { startedOn, visited, dismissed } = useJourneyStore();
  const premium = usePremium();
  const decisions = usePracticeStore((s) => s.decisions.length);
  const people = usePartnerStore((s) => s.people.length);
  const today = localDateString();
  return journeyView({ startedOn: startedOn ?? today, today, dismissed, premium, visited, decisions, people });
}

/** True while "Your first week" has something to show. */
export function useJourneyOpen(): boolean {
  return useJourneyView().show;
}

/**
 * On Today, below the signal: one slim tile for a short guided plan, one step a day.
 * The whole tile opens the step. A row of numbered pills switches days and shows how far along you are: every day
 * up to the one you are on is lit with a tick, and the days ahead are dim. Gold stays small, so the signal is the page's one hero.
 */
export function JourneyCard() {
  const { start, dismiss } = useJourneyStore();
  const reduce = useReduceMotion();
  const today = localDateString();
  const v = useJourneyView();
  const [picked, setPicked] = useState<number | null>(null);
  // Tapping the day you are already on steps the lit run back one, so even Day 1 can be switched off again.
  const [litBack, setLitBack] = useState(false);

  useEffect(() => { start(today); }, [start, today]);

  if (!v.show) return null;

  // It opens on the first step not done yet; tapping a number shows that day's step.
  const total = v.all.length;
  const index = Math.min(Math.max(picked ?? v.firstOpen, 0), total - 1);
  const step = v.all[index]!;
  const litTo = litBack ? index - 1 : index;

  return (
    <Glass style={styles.card}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={styles.top} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
          <Text style={styles.gold}>Your first week</Text>
          {`  ·  ${dayOf(index, total)}${doneSuffix(v.doneCount)}`}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Hide the first week card" onPress={dismiss} style={styles.close} hitSlop={8}>
          <Mark name="close" style={styles.closeText} />
        </Pressable>
      </View>

      {v.doneCount === 0 ? <Text style={styles.hint}>{journeyHint(total)}</Text> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={stepSpoken(index, total, step)}
        onPress={() => router.push(step.route as Href)}
        style={styles.tile}
      >
        <Animated.View key={step.key} entering={reduce ? undefined : FadeIn.duration(220)} style={styles.tileText}>
          <View style={styles.stepRow}>
            {step.done ? <Mark name="check" style={styles.stepTitle} /> : null}
            <Text style={[styles.stepTitle, styles.shrink]}>{step.label}</Text>
          </View>
          <Text style={styles.detail} numberOfLines={2}>{step.detail}</Text>
        </Animated.View>
        <Mark name="next" style={styles.chev} />
      </Pressable>

      <View style={styles.pills} accessibilityRole="tablist">
        {v.all.map((s, i) => {
          const current = i === index;
          // A sequence: every day up to the one you are on is lit with a tick; later days are dim with their number.
          const lit = i <= litTo;
          return (
            <Pressable
              key={s.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: current }}
              accessibilityLabel={`${dayOf(i, total)}, ${s.label}, ${s.done ? 'done' : 'not done yet'}`}
              onPress={() => {
                if (current && !litBack) { setLitBack(true); return; }
                setPicked(i);
                setLitBack(false);
              }}
              style={styles.pillHit}
            >
              <View style={[styles.pill, lit && styles.pillLit]}>
                {lit ? <Mark name="check" style={[styles.pillText, styles.pillTextLit]} maxScale={1.3} /> : <Text style={styles.pillText}>{String(i + 1)}</Text>}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Glass>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: space.sm, paddingHorizontal: space.lg, gap: space.xs },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  top: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.parchmentMuted },
  gold: { fontFamily: fonts.bodyBold, color: colors.parchment },
  close: { width: 52, height: 44, alignItems: 'flex-end', justifyContent: 'center' },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  shrink: { flexShrink: 1 },
  closeText: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchmentMuted },
  hint: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  tile: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.md },
  tileText: { flex: 1, gap: 2 },
  stepTitle: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 27, color: colors.parchment },
  detail: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  chev: { fontFamily: fonts.body, fontSize: 24, color: colors.parchmentMuted },
  pills: { flexDirection: 'row', gap: space.sm },
  pillHit: { flex: 1, height: 48, justifyContent: 'center' },
  pill: { height: 26, borderRadius: 13, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  // Lit: soft white with a tick, for every day up to the one you are on. Dim: an outline with the number, for the days ahead.
  pillLit: { backgroundColor: colors.picked, borderColor: 'transparent' },
  pillText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.parchmentMuted },
  pillTextLit: { color: colors.parchment },
});
