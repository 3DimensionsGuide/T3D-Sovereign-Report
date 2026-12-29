import { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LensPanel } from '@/components/LensPanel';
import { PageHeader } from '@/components/PageHeader';
import { Screen } from '@/components/Screen';
import { TriadLoader } from '@/components/TriadLoader';
import { ErrorState, LoadingState } from '@/components/StatusViews';
import { OfflineNote } from '@/components/OfflineNote';
import { PremiumGate } from '@/components/PremiumGate';
import { usePremium } from '@/lib/usePremium';
import { useTimeline } from '@/lib/useTimeline';
import { yearQuote } from '@/lib/skyText';
import { houseLine } from '@/lib/houseNames';
import { useT3DStore } from '@/store/useT3DStore';
import { labelStyle, colors, fonts, radius, space, themes } from '@/theme/tokens';

function dayLabel(isoDay: string): string {
  const [y, m, d] = isoDay.split('-').map(Number);
  return new Date(y!, (m ?? 1) - 1, d ?? 1).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
}

const SURFACE = themes.timeline.surface;

const chapterWhen = (c: { when: string; ages: string }): string =>
  `${c.when === 'now' ? 'In this year' : 'Coming next year'} · ${/\bages?\b/.test(c.ages) ? '' : 'ages '}${c.ages}`;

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
    <Screen room="road" quietArt>
      <PageHeader title="Your year ahead">
        {y ? `Your year runs from ${dayLabel(y.startsOn)} to ${dayLabel(y.endsOn)}. You are ${y.age}.` : 'The year in one view.'}
      </PageHeader>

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
          <View style={styles.card}>
            <Text style={styles.cardEyebrow}>The short version</Text>
            <Text style={styles.lead}>{y.summary}</Text>
          </View>

          <LensPanel lens="stoplight" glass={y.topic.sign} label="The topic of the year" title={`${houseLine(y.topic.house)}, in ${y.topic.sign}`} surface={SURFACE}>
            <Text style={styles.body}>{y.topic.theme}</Text>
            <Text style={styles.innerTitle}>Lord of the Year: {y.topic.lord}</Text>
            {y.topic.lordQuote ? <Text style={styles.body}>{yearQuote(y.topic.lordQuote)}</Text> : null}
          </LensPanel>

          <LensPanel
            lens="road"
            glass={y.pace.personalYear}
            label="The pace of the year"
            title={y.pace.personalYear ? `Personal Year ${y.pace.personalYear}${y.pace.word ? ` · ${y.pace.word}` : ''}` : undefined}
            note={`Universal Year ${y.pace.universalYear}`}
            surface={SURFACE}
          >
            {y.pace.personalYear && y.pace.line ? <Text style={styles.body}>{y.pace.line}</Text> : null}
          </LensPanel>

          {/* The first chapter is named beside the glass. A second one follows below it. */}
          <LensPanel
            lens="vehicle"
            label="The longer chapter"
            title={y.chapter.items[0]?.name ?? 'Between chapters'}
            note={y.chapter.items[0] ? chapterWhen(y.chapter.items[0]) : undefined}
            surface={SURFACE}
          >
            {y.chapter.items.length === 0 ? <Text style={styles.body}>{y.chapter.none}</Text> : null}
            {y.chapter.items.map((c, i) => (
              <View key={c.name} style={styles.item}>
                {i > 0 ? (
                  <>
                    <Text accessibilityRole="header" style={styles.innerTitle}>{c.name}</Text>
                    <Text style={styles.small}>{chapterWhen(c)}</Text>
                  </>
                ) : null}
                <Text style={styles.body}>{c.text}</Text>
              </View>
            ))}
          </LensPanel>

          <Text style={styles.small}>{y.closing}</Text>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: SURFACE, borderRadius: radius.lg, padding: space.lg, gap: 10,
  },
  cardEyebrow: { ...labelStyle, color: colors.parchmentMuted },
  lead: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 26, color: colors.parchment },
  innerTitle: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 24, color: colors.parchment, marginTop: 4 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20, color: colors.parchmentMuted },
  item: { gap: 6 },
});
