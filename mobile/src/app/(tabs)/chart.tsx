import { useCallback, useEffect, useRef, useState } from 'react';
import { SkeletonCards } from '@/components/Skeleton';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Pressable } from '@/components/Pressable';
import { tap } from '@/lib/haptics';
import { isReduceMotion } from '@/lib/motion';
import { Redirect, router, useIsFocused, useLocalSearchParams, type Href } from 'expo-router';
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
import { KeepChartCard } from '@/components/KeepChartCard';
import { InviteCard } from '@/components/InviteCard';
import { Sigil } from '@/components/Sigil';
import { TriadCard } from '@/components/TriadCard';
import { TriadPortrait } from '@/components/TriadPortrait';
import { BodygraphPanel, WheelPanel, type VehicleSide } from '@/components/ChartPanels';
import { DualVehicleCard } from '@/components/DualVehicleCard';
import { useSkyNow } from '@/lib/useSkyNow';
import { OfflineNote } from '@/components/OfflineNote';
import { Segmented } from '@/components/Segmented';
import { readAsk, type ChartAsk } from '@/lib/chartLinks';
import { useChartData } from '@/lib/useChartData';
import { formatLongitude } from '@/lib/api';
import { useT3DStore } from '@/store/useT3DStore';
import { TriadEdge } from '@/components/TriadEdge';
import { colors, fonts, guidance, radius, space, themes } from '@/theme/tokens';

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
  /** Which of the two bodygraphs is showing. */
  const [side, setSide] = useState<VehicleSide>('earthly');
  const { width, height } = useWindowDimensions();
  const [replay, setReplay] = useState(0);
  // The page may be built before it is opened. The dial comes together the first time it is seen.
  const focused = useIsFocused();
  const [seen, setSeen] = useState(focused);
  if (focused && !seen) setSeen(true);
  const scrollRef = useRef<ScrollView | null>(null);
  /** Set by the star while it waits to be seen. It is asked again as the page scrolls. */
  const checkStar = useRef<(() => void) | null>(null);
  const onScrollY = useCallback(() => checkStar.current?.(), []);
  /** Where the Overview, Wheel and Bodygraph switch sits on the page. */
  const switchY = useRef(0);
  /** Where the Wheel or Bodygraph starts on the page. */
  const areaY = useRef(0);
  /** True from the moment a link asks for a drawing until the page has moved to it. */
  const bringDrawing = useRef(false);
  /** Stops at the drawing itself, so the lit part and the words under it are both clear of the tab bar. */
  const onFigureTop = useCallback((y: number) => {
    if (!bringDrawing.current) return;
    bringDrawing.current = false;
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: areaY.current + y - space.md, animated: false }));
  }, []);
  /** What a link from another tab asked to see. Changing the view by hand lets go of it. */
  const [ask, setAsk] = useState<ChartAsk | null>(null);
  /** The dial stays above the switch in every view, so picking the Wheel or Bodygraph brings the switch to the top. */
  const showView = useCallback((next: typeof view) => {
    setAsk(null);
    bringDrawing.current = false;
    setView(next);
    const to = next === 'overview' ? 0 : Math.max(0, switchY.current - space.md);
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: to, animated: !isReduceMotion() }));
  }, []);
  const { view: askView, center, point, zodiac, transit, aspect, t: askedAt } = useLocalSearchParams<Record<'view' | 'center' | 'point' | 'zodiac' | 'transit' | 'aspect' | 't', string>>();
  // Links from Today, Readings and Timeline open this tab on one part of the chart. The page is already in place when
  // the tab opens, so it moves there at once instead of scrolling past the dial.
  useEffect(() => {
    const next = readAsk({ view: askView, center, point, zodiac, transit, aspect, t: askedAt });
    if (!next) return;
    setView(next.view);
    setAsk(next);
    bringDrawing.current = 'center' in next || 'point' in next;
    setSide('earthly');
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ y: Math.max(0, switchY.current - space.md), animated: false }));
  }, [askView, center, point, zodiac, transit, aspect, askedAt]);
  const drawing = useChartData(chart?.leadId);
  const skyNow = useSkyNow(chart?.leadId);

  const openLens = (lens: LensName) => {
    router.push({ pathname: '/readings', params: { lens, t: String(Date.now()) } } as unknown as Href);
  };

  const shareSigil = () => router.push({ pathname: '/share-card', params: { kind: 'sigil' } } as unknown as Href);

  if (!chart || !profile) return <Redirect href="/onboarding" />;

  const fullName = [profile.firstName, profile.middleName, profile.lastName].filter(Boolean).join(' ');
  // A long name takes a second line at a smaller size, rather than shrinking until it is hard to read.
  const longName = fullName.length > 20;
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
    <Screen room="observatory" refreshing={drawing.refreshing} onRefresh={drawing.refresh} scrollRef={scrollRef} onScrollY={onScrollY}>
      <View style={styles.hero}>
        <Pressable
          accessibilityRole="imagebutton"
          accessibilityLabel="Your T3D Sigil: a drawing made from your chart, with your Vehicle at the center, your Road around it, and your Stoplight on the outer ring. Double tap to watch it come together."
          onPress={() => { tap(); setReplay((n) => n + 1); }}
          style={styles.dial}
        >
          <Sigil chart={chart} birthTimeKnown={profile.birthTimeKnown} size={width} animate wait={!seen} replay={replay} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Share your Sigil" onPress={shareSigil} style={styles.share}>
          <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
            <Path d="M10 12.5V2.5M6.5 6L10 2.5L13.5 6M5 9H4V17.5H16V9H15" stroke={colors.parchment} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.1} numberOfLines={longName ? 3 : 1} adjustsFontSizeToFit minimumFontScale={0.6} style={[styles.name, longName && styles.nameLong]}>
          {fullName}
        </Text>
        <Text style={styles.meta}>{birthLine(profile.birthDate, profile.birthTimeKnown ? profile.birthTime : null, profile.city)}</Text>
      </View>

      <View onLayout={(e) => { switchY.current = e.nativeEvent.layout.y; }}>
        <Segmented options={VIEW_OPTIONS} value={view} onChange={showView} />
      </View>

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

      {drawing.data?.cosmic ? (
        <FadeIn delay={150}>
          <DualVehicleCard
            earthly={drawing.data.humanDesign}
            cosmic={drawing.data.cosmic.vehicle}
            guide={drawing.data.cosmic.guide}
            birthTimeKnown={profile.birthTimeKnown}
            onOpen={(next) => { setSide(next); showView('bodygraph'); }}
            seen={seen}
            checkSeen={checkStar}
          />
        </FadeIn>
      ) : null}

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
          <Text style={[guidance, styles.sigilNote]}>
            Drawn only from your chart, so no two are alike: your Vehicle in the center, your Road around it, and your Sun, Moon and Rising on the outer ring.
          </Text>
          {/* Side by side at equal widths, rather than two buttons each sized to its own words. */}
          <View style={styles.sigilActions}>
            <View style={styles.half}>
              <GoldButton label="Share" variant="ghost" fit onPress={shareSigil} />
            </View>
            <View style={styles.half}>
              <GoldButton label="Wallpaper" variant="ghost" fit onPress={() => router.push({ pathname: '/share-card', params: { kind: 'wallpaper' } } as unknown as Href)} />
            </View>
          </View>
        </View>
      </FadeIn>

      <FadeIn delay={350}><KeepChartCard /></FadeIn>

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
        // Tall enough that the switch can reach the top of the screen while the drawing is still loading.
        <View onLayout={(e) => { areaY.current = e.nativeEvent.layout.y; }} style={[styles.chartArea, { minHeight: height * 0.8 }]}>
          {drawing.offline && drawing.data ? <OfflineNote savedAt={drawing.savedAt} /> : null}
          {drawing.data ? (
            view === 'wheel' ? (
              <WheelPanel onFigureTop={onFigureTop} key={ask?.t ?? 'wheel'} ask={ask?.view === 'wheel' && 'point' in ask ? ask : null} tropical={drawing.data.tropical} sidereal={drawing.data.sidereal} sky={skyNow.positions} birthTimeKnown={profile.birthTimeKnown} />
            ) : (
              <BodygraphPanel onFigureTop={onFigureTop} key={ask?.t ?? 'bodygraph'} center={ask?.view === 'bodygraph' && 'center' in ask ? ask.center : null} earthly={drawing.data.humanDesign} cosmic={drawing.data.cosmic?.vehicle} side={side} onSide={setSide} />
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
  hero: { alignItems: 'center', gap: 4, paddingBottom: space.sm },
  /** Edge to edge: it steps out of the page's side padding and up toward the clock. */
  dial: { marginHorizontal: -space.lg, marginTop: -space.md },
  share: {
    position: 'absolute', right: -4, top: -space.md, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(60,64,72,0.5)',
  },
  name: { alignSelf: 'stretch', textAlign: 'center', fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 40, lineHeight: 50, color: colors.parchment },
  nameLong: { fontSize: 32, lineHeight: 40 },
  meta: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted, textAlign: 'center' },
  moreStack: { gap: space.md },
  sigilCard: {
    alignItems: 'center', gap: space.md, padding: space.lg, marginTop: space.md,
    borderRadius: radius.lg, backgroundColor: T.surface, overflow: 'hidden',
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
