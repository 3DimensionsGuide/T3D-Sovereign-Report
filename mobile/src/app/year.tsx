import { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { TriadLoader } from '@/components/TriadLoader';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoldButton } from '@/components/GoldButton';
import { ErrorState, LoadingState } from '@/components/StatusViews';
import { OfflineNote } from '@/components/OfflineNote';
import { PremiumGate } from '@/components/PremiumGate';
import { usePremium } from '@/lib/usePremium';
import { useTimeline } from '@/lib/useTimeline';
import { yearQuote } from '@/lib/skyText';
import { houseLine } from '@/lib/houseNames';
import { useT3DStore } from '@/store/useT3DStore';
import { labelStyle, colors, fonts, heroCard, radius, space, TOUCH, guidance } from '@/theme/tokens';

import { AccentView } from '@/components/AccentView';
import { LENS_TEXT } from '@/components/Lens';
function dayLabel(isoDay: string): string {
  const [y, m, d] = isoDay.split('-').map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function YearAheadScreen() {
  const chart = useT3DStore((s) => s.chart);
  const { data, error, loading, refreshing, refresh, retry, offline, savedAt } = useTimeline(chart?.leadId, 60);
  const premium = usePremium();
  const y = premium ? data?.yearAhead : undefined;

  // A copy saved before this screen existed has no year ahead in it. Fetch a fresh one once, by itself.
  const triedRefresh = useRef(false);
  const missing = premium && Boolean(data) && !y;
  useEffect(() => {
    if (missing && !offline && !triedRefresh.current) {
      triedRefresh.current = true;
      refresh();
    }
  }, [missing, offline, refresh]);

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
          <Text style={styles.eyebrow}>Your year ahead</Text>
          <Text accessibilityRole="header" style={styles.title}>The year in one view</Text>

          {!premium ? (
            <PremiumGate title="Your year ahead" detail="Your Personal Year, the topic and Lord of your year, and the longer chapter you are in, laid out in order." />
          ) : null}

          {premium && loading && !data ? <LoadingState label="Reading your year…" /> : null}
          {premium && error && !data ? (
            <ErrorState message={error} onRetry={retry} />
          ) : null}
          {premium && offline && data ? <OfflineNote savedAt={savedAt} /> : null}

          {premium && data && !y && (refreshing || !triedRefresh.current) ? <TriadLoader /> : null}
          {premium && data && !y && !refreshing && triedRefresh.current ? (
            <ErrorState message="We could not load your year ahead just now. Check your connection and try again." onRetry={() => refresh()} />
          ) : null}

          {y ? (
            <>
              <Text style={guidance}>
                Your year runs from {dayLabel(y.startsOn)} to {dayLabel(y.endsOn)}. You are {y.age}.
              </Text>
              <AccentView style={[styles.card, styles.heroCard, { borderLeftColor: colors.gold }]}>
                <Text style={styles.cardEyebrow}>The short version</Text>
                <Text style={styles.body}>{y.summary}</Text>
              </AccentView>

              <AccentView style={[styles.card, { borderLeftColor: colors.stoplight }]}>
                <Text style={[styles.cardEyebrow, { color: LENS_TEXT.stoplight }]}>● The topic of the year</Text>
                <Text accessibilityRole="header" style={styles.cardTitle}>
                  {houseLine(y.topic.house)}, in {y.topic.sign}
                </Text>
                <Text style={styles.body}>{y.topic.theme}</Text>
                <Text style={styles.innerTitle}>Lord of the Year: {y.topic.lord}</Text>
                {y.topic.lordQuote ? <Text style={styles.body}>{yearQuote(y.topic.lordQuote)}</Text> : null}
              </AccentView>

              <AccentView style={[styles.card, { borderLeftColor: colors.road }]}>
                <Text style={[styles.cardEyebrow, { color: LENS_TEXT.road }]}>▲ The pace of the year</Text>
                {y.pace.personalYear ? (
                  <>
                    <Text accessibilityRole="header" style={styles.cardTitle}>
                      Personal Year {y.pace.personalYear}{y.pace.word ? ` · ${y.pace.word}` : ''}
                    </Text>
                    {y.pace.line ? <Text style={styles.body}>{y.pace.line}</Text> : null}
                  </>
                ) : null}
                <Text style={styles.small}>Universal Year {y.pace.universalYear}.</Text>
              </AccentView>

              <AccentView style={[styles.card, { borderLeftColor: colors.vehicle }]}>
                <Text style={[styles.cardEyebrow, { color: LENS_TEXT.vehicle }]}>◆ The longer chapter</Text>
                {y.chapter.items.length === 0 ? (
                  <Text style={styles.body}>{y.chapter.none}</Text>
                ) : (
                  y.chapter.items.map((c) => (
                    <View key={c.name} style={styles.item}>
                      <Text accessibilityRole="header" style={styles.cardTitle}>{c.name}</Text>
                      <Text style={styles.small}>
                        {c.when === 'now' ? 'In this year' : 'Coming next year'} · ages {c.ages}
                      </Text>
                      <Text style={styles.body}>{c.text}</Text>
                    </View>
                  ))
                )}
              </AccentView>

              <Text style={styles.small}>{y.closing}</Text>
            </>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.obsidian },
  safe: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.md },
  back: { minHeight: TOUCH - 4, justifyContent: 'center', alignSelf: 'flex-start' },
  backText: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.3, color: colors.parchmentMuted },
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 32, lineHeight: 40, color: colors.parchment },
  lede: { fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.parchmentMuted },
  card: {
    backgroundColor: colors.charcoal, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.hairline,
    borderLeftWidth: 4, padding: space.lg, gap: 10,
  },
  heroCard: { ...heroCard },
  cardEyebrow: { ...labelStyle, color: colors.parchmentMuted },
  cardTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  innerTitle: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 24, color: colors.parchment, marginTop: 4 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: colors.parchmentMuted },
  item: { gap: 6 },
});
