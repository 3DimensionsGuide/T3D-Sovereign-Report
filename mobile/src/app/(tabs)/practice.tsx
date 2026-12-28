import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, type ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ReadingStatus } from '@/components/ReadingBlocks';
import { DecideFlow } from '@/components/practice/DecideFlow';
import { DecisionLog } from '@/components/practice/DecisionLog';
import { SevenDay } from '@/components/practice/SevenDay';
import { Together } from '@/components/practice/Together';
import { PremiumGate } from '@/components/PremiumGate';
import { cameFrom, readTransit, type DecideParams, type Transit } from '@/lib/decideLink';
import { localDateString } from '@/lib/localDate';
import { usePractice } from '@/lib/usePractice';
import { usePremium } from '@/lib/usePremium';
import { useT3DStore } from '@/store/useT3DStore';
import { labelStyle, colors, fonts, space, guidance } from '@/theme/tokens';

type Mode = 'decide' | 'together' | 'log' | 'week';

/** The week comes first: it is the practice a person returns to every day. Each label says what it does. */
const OPTIONS = [
  { value: 'week', label: 'My week' },
  { value: 'decide', label: 'Decide' },
  { value: 'log', label: 'History' },
  { value: 'together', label: 'Together' },
] as const;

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
  const pick = (next: Mode) => { setFrom(null); setMode(next); };

  return (
    <Screen room="ritual" scrollRef={scrollRef} refreshing={refreshing} onRefresh={refresh}>
      <View style={styles.head}>
        <Text style={styles.eyebrow}>Put it to work</Text>
        <Text accessibilityRole="header" style={styles.title}>Practice</Text>
        {/* One line, so the first card starts higher. Each view says where its notes are kept, at the point of writing. */}
        <Text style={guidance}>Live your design, daily.</Text>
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
            <DecideFlow data={data} from={from ? cameFrom(from, localDateString()) : null} onSaved={() => pick('log')} />
          ) : mode === 'log' ? (
            <DecisionLog data={data} onDecide={() => setMode('decide')} />
          ) : (
            <SevenDay data={data} />
          )
        ) : null}
      </ReadingStatus>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // A plain label: Practice spans all three lenses, so it borrows none of their symbols.
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  head: { gap: 6, paddingTop: space.lg, paddingBottom: space.sm },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 32, lineHeight: 40, color: colors.parchment },
  sub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchmentMuted },
});
