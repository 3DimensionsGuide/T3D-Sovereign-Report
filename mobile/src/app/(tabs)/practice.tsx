import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ReadingStatus } from '@/components/ReadingBlocks';
import { CheckGlass } from '@/components/practice/CheckGlass';
import { CheckLabels } from '@/components/practice/CheckLabels';
import { DecideFlow } from '@/components/practice/DecideFlow';
import { DecisionLog } from '@/components/practice/DecisionLog';
import { SevenDay } from '@/components/practice/SevenDay';
import { WeekLabels, WeekRods } from '@/components/practice/WeekRods';
import { Together } from '@/components/practice/Together';
import { PremiumGate } from '@/components/PremiumGate';
import { cameFrom, readTransit, type DecideParams, type Transit } from '@/lib/decideLink';
import { localDateString } from '@/lib/localDate';
import { DARK, GLASS_HEIGHT, GLASS_WIDTH, LABEL_HEIGHT, LABEL_TOP, lampsFor, lampsOf } from '@/lib/checkGlass';
import { isReduceMotion } from '@/lib/motion';
import { spokenLamps } from '@/lib/practiceLamps';
import { useDecide } from '@/lib/useDecide';
import { useLocalDate } from '@/lib/useLocalDate';
import { weekOf } from '@/lib/weekGlass';
import { usePractice } from '@/lib/usePractice';
import { usePremium } from '@/lib/usePremium';
import { usePracticeStore } from '@/store/usePracticeStore';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, fonts, space, guidance } from '@/theme/tokens';

type Mode = 'decide' | 'together' | 'log' | 'week';

/** The week comes first: it is the practice a person returns to every day. Each label says what it does. */
const OPTIONS = [
  { value: 'week', label: 'My week' },
  { value: 'decide', label: 'Decide' },
  { value: 'log', label: 'History' },
  { value: 'together', label: 'Together' },
] as const;

/** How far the picture starts above the safe area (below it, when negative), and how far the title is pulled up to sit above the lamps. */
const GLASS_RISE = -4;
const TITLE_RISE = 14;
/** The rods are taller than the lamps, so they stand a little lower to clear the line under the title. */
const ROD_DROP = 8;

export default function Practice() {
  const chart = useT3DStore((s) => s.chart);
  const { data, error, loading, retry, offline, savedAt, refresh, refreshing } = usePractice(chart?.leadId);
  const [mode, setMode] = useState<Mode>('week');
  const premium = usePremium();
  const scrollRef = useRef<ScrollView | null>(null);
  /** The transit someone came from, until they save the decision or leave Decide. */
  const [from, setFrom] = useState<Transit | null>(null);
  const { transit, natal, aspect, nature, until, t } = useLocalSearchParams<DecideParams>();
  // Timeline's "Weigh a decision" opens this tab on Decide. A decision already under way keeps its answers.
  useEffect(() => {
    const next = readTransit({ transit, natal, aspect, nature, until });
    if (!next) return;
    setFrom(next);
    setMode('decide');
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: 0, animated: false }));
  }, [transit, natal, aspect, nature, until, t]);
  const flow = useDecide(data);
  /** A half-finished decision waits while another part of Practice is open, and so does the transit it began with. */
  const pick = (next: Mode) => { if (flow.stepIndex < 0) setFrom(null); setMode(next); };
  // Each check starts back at the top, where the lamp just answered lights up. It waits for the next question to be
  // on the page: asked for any sooner, the scroll was lost when the page changed length.
  const toTop = () => { requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: 0, animated: !isReduceMotion() })); };
  const lastStep = useRef(flow.stepIndex);
  useEffect(() => {
    if (lastStep.current === flow.stepIndex) return undefined;
    lastStep.current = flow.stepIndex;
    const frame = requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: 0, animated: !isReduceMotion() }));
    return () => cancelAnimationFrame(frame);
  }, [flow.stepIndex]);

  const { width } = useWindowDimensions();
  const insetTop = useSafeAreaInsets().top;
  const scale = width / GLASS_WIDTH;
  const glassTop = insetTop - GLASS_RISE;
  const latest = usePracticeStore((s) => s.decisions[0]);
  const startedOn = usePracticeStore((s) => s.startedOn);
  const entries = usePracticeStore((s) => s.entries);
  const week = weekOf(startedOn, entries, useLocalDate());
  const inWeek = premium && mode === 'week';
  const deciding = premium && mode === 'decide';
  const remembering = premium && mode === 'log' && !!latest;
  const lamps = deciding ? lampsFor(flow.answers, flow.stepIndex) : remembering ? lampsOf(latest) : DARK;

  return (
    <Screen
      room="studio"
      scrollRef={scrollRef}
      refreshing={refreshing}
      onRefresh={refresh}
      heroHeight={glassTop + GLASS_HEIGHT * scale}
      hero={
        <View style={{ paddingTop: glassTop }}>
          {/* Both wait ready, so moving between My week and Decide never shows an empty stage. */}
          <View style={{ opacity: inWeek ? 0 : 1 }}><CheckGlass lamps={lamps} width={width} /></View>
          <View style={[styles.stage, { top: glassTop + ROD_DROP * scale, opacity: inWeek ? 1 : 0 }]}><WeekRods week={week} width={width} /></View>
        </View>
      }
    >
      {/* The title sits over the top of the picture and the labels under the glass. Taller text pushes the labels down. */}
      <View style={[styles.head, { minHeight: LABEL_TOP * scale - GLASS_RISE - space.lg + TITLE_RISE }]}>
        <Text maxFontSizeMultiplier={1.2} accessibilityRole="header" style={styles.title}>Practice</Text>
        <Text maxFontSizeMultiplier={1.2} style={guidance}>Live your design, daily.</Text>
      </View>
      <View style={styles.labels}>
        {inWeek ? <WeekLabels week={week} width={width} /> : null}
        {deciding || remembering ? (
          <CheckLabels
            lamps={lamps}
            current={deciding ? flow.stepIndex : undefined}
            width={width}
            spoken={`${deciding ? 'Three checks' : 'Your latest decision'}. ${spokenLamps(lamps)}`}
          />
        ) : null}
      </View>
      {!premium ? (
        <PremiumGate title="The Practice tab" detail="Daily practices that put your Strategy and timing to work: a seven-day experiment, a three-check decision flow, your history, and deciding together." />
      ) : null}
      {premium ? <Segmented options={OPTIONS} value={mode} onChange={pick} /> : null}
      {/* No line under the tabs: each view's own card says what it is. */}
      {premium && mode === 'together' ? <Together /> : null}
      {premium && mode !== 'together' ? (
      <ReadingStatus loading={loading} error={error} hasData={!!data} loadingText="Loading your practice…" onRetry={retry} offline={offline} savedAt={savedAt}>
        {data ? (
          mode === 'decide' ? (
            <DecideFlow
              data={data}
              flow={flow}
              from={from ? cameFrom(from, localDateString()) : null}
              onSaved={() => { setFrom(null); setMode('log'); }}
            />
          ) : mode === 'log' ? (
            <DecisionLog data={data} onDecide={() => setMode('decide')} />
          ) : (
            <SevenDay data={data} onLight={toTop} />
          )
        ) : null}
      </ReadingStatus>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: 2, marginTop: -TITLE_RISE },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 40, lineHeight: 50, color: colors.parchment },
  stage: { position: 'absolute', left: 0 },
  // The labels line up with the glass, which runs the full width of the phone.
  labels: { height: LABEL_HEIGHT, marginHorizontal: -space.lg, marginTop: -space.md },
});
