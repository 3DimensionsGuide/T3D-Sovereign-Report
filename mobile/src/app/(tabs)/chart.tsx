import { useEffect, useState } from 'react';
import { SkeletonCards } from '@/components/Skeleton';
import { StyleSheet, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams, type Href } from 'expo-router';
import { clockTime } from '@/lib/copyText';
import { Screen } from '@/components/Screen';
import { FadeIn } from '@/components/FadeIn';
import { GoldButton } from '@/components/GoldButton';
import { ErrorState, LoadingState } from '@/components/StatusViews';
import { authorityId, planetId, STRATEGY_ID } from '@/lib/termIds';
import { Disclosure } from '@/components/Disclosure';
import { MiniBody } from '@/components/MiniBody';
import { MiniRoad } from '@/components/MiniRoad';
import { MiniWheel } from '@/components/MiniWheel';
import type { LensName } from '@/components/Lens';
import { BirthDataCard } from '@/components/BirthDataCard';
import { ReminderCard } from '@/components/ReminderCard';
import { HeadsUpCard } from '@/components/HeadsUpCard';
import { InviteCard } from '@/components/InviteCard';
import { Sigil } from '@/components/Sigil';
import { TriadCard } from '@/components/TriadCard';
import { TriadPortrait } from '@/components/TriadPortrait';
import { BodygraphPanel, WheelPanel } from '@/components/ChartPanels';
import { useSkyNow } from '@/lib/useSkyNow';
import { OfflineNote } from '@/components/OfflineNote';
import { Segmented } from '@/components/Segmented';
import { useChartData } from '@/lib/useChartData';
import { formatLongitude } from '@/lib/api';
import { useT3DStore } from '@/store/useT3DStore';
import { TriadEdge } from '@/components/TriadEdge';
import { labelStyle, colors, fonts, guidance, radius, space, themes } from '@/theme/tokens';

const T = themes.chart;

const VIEW_OPTIONS = [
  { value: 'overview', label: 'Overview' },
  { value: 'wheel', label: 'Wheel' },
  { value: 'bodygraph', label: 'Bodygraph' },
] as const;

/** "September 30, 1993 · 9:51 AM · Los Angeles": the birth line as a person would say it. */
export function birthLine(isoDate: string, time: string | null, city: string): string {
  const [y, m, d] = isoDate.split('-').map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  let when = 'time unknown';
  if (time) {
    const [h, min] = time.split(':').map(Number) as [number, number];
    when = clockTime(new Date(2000, 0, 1, h, min));
  }
  return [date, when, city].filter(Boolean).join(' · ');
}

export default function Chart() {
  const chart = useT3DStore((state) => state.chart);
  const profile = useT3DStore((state) => state.profile);
  const [view, setView] = useState<'overview' | 'wheel' | 'bodygraph'>('overview');
  const { view: requestedView, t: requestedAt } = useLocalSearchParams<{ view?: string; t?: string }>();
  // Today's bodygraph chip opens this tab straight on the bodygraph.
  useEffect(() => {
    if (requestedView === 'bodygraph' || requestedView === 'wheel') setView(requestedView);
  }, [requestedView, requestedAt]);
  const drawing = useChartData(chart?.leadId);
  const skyNow = useSkyNow(chart?.leadId);

  const openLens = (lens: LensName) => {
    router.push({ pathname: '/readings', params: { lens, t: String(Date.now()) } } as unknown as Href);
  };

  if (!chart || !profile) return <Redirect href="/onboarding" />;

  const { humanDesign: hd, numerology: num, astrology: astro } = chart;
  const risingNote = profile.birthTimeKnown
    ? null
    : 'Rising sign uses 12:00 noon because no birth time was entered.';
  // Both halves of a Profile are Sun lines, and the Sun crosses into a new line about once a day,
  // so noon cannot settle it. Unlike the Rising sign this is true of every birth, not only some.
  const profileNote = profile.birthTimeKnown
    ? null
    : 'Profile uses 12:00 noon because no birth time was entered, so it is not settled. Your Vehicle reading says which it could be.';

  return (
    <Screen room="observatory" refreshing={drawing.refreshing} onRefresh={drawing.refresh}>
      <FadeIn>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Your T3D chart</Text>
          <Text accessibilityRole="header" style={styles.name}>
            {[profile.firstName, profile.middleName, profile.lastName].filter(Boolean).join(' ')}
          </Text>
          <Text style={styles.meta}>{birthLine(profile.birthDate, profile.birthTimeKnown ? profile.birthTime : null, profile.city)}</Text>
        </View>
      </FadeIn>

      <FadeIn delay={60}>
        <Segmented options={VIEW_OPTIONS} value={view} onChange={setView} />
      </FadeIn>

      {view === 'overview' ? (
        <>
      <FadeIn delay={80}>
        <TriadPortrait chart={chart} onOpenLens={openLens} live />
      </FadeIn>

      <FadeIn delay={100}>
        <TriadCard
          accent={colors.vehicle}
          glyph="◆"
          metaphor="The Vehicle"
          system="Human Design"
          drawing={drawing.data ? <MiniBody definedCenters={drawing.data.humanDesign.definedCenters} /> : undefined}
          drawingCaption="Bodygraph"
          // Type and Profile are the portrait's headline above, so the card carries the rest.
          rows={[
            // The server's wording (one source for every screen) wins over the copy saved on this phone at sign-up.
            { label: 'Strategy', value: drawing.data?.humanDesign.strategy ?? hd.strategy, labelId: STRATEGY_ID },
            { label: 'Authority', value: hd.authority, valueId: authorityId(hd.authority), labelId: 'hd:authority' },
          ]}
          notes={[profileNote]}
          onOpen={() => openLens('vehicle')}
          openLabel="Read your Vehicle reading"
        />
      </FadeIn>

      <FadeIn delay={200}>
        <TriadCard
          accent={colors.road}
          glyph="▲"
          metaphor="The Road"
          system="Numerology"
          drawing={<MiniRoad />}
          drawingCaption="Pinnacles"
          // Life Path and Destiny are the portrait's headline above.
          rows={[
            { label: 'Soul Urge', value: String(num.soulUrge), labelId: 'num:soulurge', valueId: `num:${num.soulUrge}` },
            { label: 'Personality', value: String(num.personality), labelId: 'num:personality', valueId: `num:${num.personality}` },
            { label: 'Hidden Passion', value: String(num.hiddenPassion), labelId: 'num:hiddenpassion', valueId: `num:${num.hiddenPassion}` },
          ]}
          moreRows={[
            {
              label: 'Karmic Lessons',
              labelId: 'num:karmic',
              value: num.karmicLessons.length ? num.karmicLessons.join(', ') : 'None',
            },
          ]}
          moreLabel="More numbers"
          onOpen={() => openLens('road')}
          openLabel="Read your Road reading"
        />
      </FadeIn>

      <FadeIn delay={300}>
        <TriadCard
          accent={colors.stoplight}
          glyph="●"
          metaphor="The Stoplight"
          system="Astrology"
          drawing={<MiniWheel astro={astro} />}
          drawingCaption="Birth sky"
          // The portrait names the Sun and Moon signs; here they get their exact degrees, with the Rising.
          rows={[
            { label: 'Sun', value: astro.tropicalSun.formatted, labelId: planetId('sun') },
            { label: 'Moon', value: astro.tropicalMoon.formatted, labelId: planetId('moon') },
            { label: 'Rising', value: formatLongitude(astro.tropicalAscendant), labelId: 'astro:ascendant' },
          ]}
          notes={['Tropical leads here: it follows the seasons and is the Western standard. Sidereal is a second lens.', risingNote]}
          moreRows={[
            { label: 'Sidereal Sun', value: astro.siderealSun.formatted, labelId: 'astro:sidereal' },
            { label: 'Sidereal Rising', value: formatLongitude(astro.siderealAscendant), labelId: 'astro:ascendant' },
          ]}
          moreLabel="Sidereal lens"
          onOpen={() => openLens('stoplight')}
          openLabel="Read your Stoplight reading"
        />
      </FadeIn>

      <FadeIn delay={340}>
        <View style={styles.sigilCard}>
          <TriadEdge />
          <Text accessibilityRole="header" style={styles.sigilTitle}>Your Sigil</Text>
          <Sigil chart={chart} birthTimeKnown={profile.birthTimeKnown} size={240} />
          <Text style={[guidance, styles.sigilNote]}>
            Drawn only from your chart, so no two are alike: your Vehicle in the center, your Road around it, and your Sun, Moon and Rising on the outer ring.
          </Text>
          {/* Side by side at equal widths, rather than two buttons each sized to its own words. */}
          <View style={styles.sigilActions}>
            <View style={styles.half}>
              <GoldButton label="Share" variant="ghost" fit onPress={() => router.push({ pathname: '/share-card', params: { kind: 'sigil' } } as unknown as Href)} />
            </View>
            <View style={styles.half}>
              <GoldButton label="Wallpaper" variant="ghost" fit onPress={() => router.push({ pathname: '/share-card', params: { kind: 'wallpaper' } } as unknown as Href)} />
            </View>
          </View>
        </View>
      </FadeIn>

      <FadeIn delay={360}>
        <Disclosure label="Birth details, reminder and settings">
          <View style={styles.moreStack}>
            <BirthDataCard profile={profile} />
            <InviteCard />
            <ReminderCard />
            <HeadsUpCard />
            <GoldButton label="Edit birth details" variant="ghost" onPress={() => router.push('/onboarding')} />
          </View>
        </Disclosure>
      </FadeIn>

        </>
      ) : (
        <View style={styles.chartArea}>
          {drawing.offline && drawing.data ? <OfflineNote savedAt={drawing.savedAt} /> : null}
          {drawing.data ? (
            view === 'wheel' ? (
              <WheelPanel tropical={drawing.data.tropical} sidereal={drawing.data.sidereal} sky={skyNow.positions} birthTimeKnown={profile.birthTimeKnown} />
            ) : (
              <BodygraphPanel hd={drawing.data.humanDesign} />
            )
          ) : drawing.error ? (
            <ErrorState message={drawing.error} onRetry={drawing.retry} />
          ) : (
            <SkeletonCards count={2} label="Drawing your chart…" />
          )}
        </View>
      )}

      <FadeIn delay={400}>
        <View style={styles.actions}>
          <GoldButton label="Share your T3D card" onPress={() => router.push('/share-card' as Href)} />
          <GoldButton label="Browse all terms" variant="ghost" onPress={() => router.push('/glossary')} />
        </View>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 6, paddingTop: space.lg, paddingBottom: space.sm },
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  name: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 32, lineHeight: 40, color: colors.parchment },
  meta: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted },
  moreStack: { gap: space.md },
  sigilCard: {
    alignItems: 'center', gap: space.md, padding: space.lg, marginTop: space.md,
    borderRadius: radius.lg, borderWidth: 1, borderColor: T.edge, backgroundColor: T.surface, overflow: 'hidden',
  },
  sigilTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 30, color: colors.parchment, alignSelf: 'flex-start' },
  sigilNote: { alignSelf: 'stretch' },
  sigilActions: { flexDirection: 'row', gap: space.sm, alignSelf: 'stretch' },
  half: { flex: 1 },
  actions: { marginTop: space.md, gap: 12 },
  chartArea: { marginTop: space.md },
  centerBox: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl },
  errorText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.danger, textAlign: 'center' },
});
