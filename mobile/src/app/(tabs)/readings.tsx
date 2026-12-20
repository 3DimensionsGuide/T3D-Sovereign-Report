import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { FadeIn } from '@/components/FadeIn';
import { Segmented } from '@/components/Segmented';
import { LENS_COLOR, LensIcon, LensLabel } from '@/components/Lens';
import { ReadingCardOpenProvider, ReadingContents, ReadingJumpProvider, ReadingLensProvider } from '@/components/ReadingBlocks';
import { NumerologyReading } from '@/components/readings/NumerologyReading';
import { StoplightReading } from '@/components/readings/StoplightReading';
import { StickyMiniBody } from '@/components/readings/StickyMiniBody';
import { StickyMiniRoad } from '@/components/readings/StickyMiniRoad';
import { StickyMiniWheel } from '@/components/readings/StickyMiniWheel';
import { VehicleReading } from '@/components/readings/VehicleReading';
import { nextFocus } from '@/lib/bodygraphFocus';
import { nextOpenCard } from '@/lib/pinnedBar';
import { labelStyle, colors, fonts, space, guidance } from '@/theme/tokens';

const OPTIONS = [
  { value: 'vehicle', label: 'Vehicle', icon: (on: boolean) => <LensIcon lens="vehicle" size={13} color={on ? colors.obsidian : undefined} /> },
  { value: 'road', label: 'Road', icon: (on: boolean) => <LensIcon lens="road" size={13} color={on ? colors.obsidian : undefined} /> },
  { value: 'stoplight', label: 'Stoplight', icon: (on: boolean) => <LensIcon lens="stoplight" size={13} color={on ? colors.obsidian : undefined} /> },
] as const;

type Lens = (typeof OPTIONS)[number]['value'];

const HEADINGS: Record<Lens, { eyebrow: string; title: string; sub: string; accent: string }> = {
  vehicle: {
    eyebrow: 'The Vehicle',
    title: 'Human Design',
    sub: 'The machinery you drive: how your energy works and how you decide.',
    accent: LENS_COLOR.vehicle,
  },
  road: {
    eyebrow: 'The Road',
    title: 'Numerology',
    sub: 'What your numbers mean, and how they work together.',
    accent: LENS_COLOR.road,
  },
  stoplight: {
    eyebrow: 'The Stoplight',
    title: 'Astrology',
    sub: 'Your sky at birth, and where you are in time.',
    accent: LENS_COLOR.stoplight,
  },
};

/** Each lens is its own room: its colour of light and its own geometry behind the reading. */
const READING_ROOM = { vehicle: 'readingVehicle', road: 'readingRoad', stoplight: 'readingStoplight' } as const;

export default function Readings() {
  const [lens, setLens] = useState<Lens>('vehicle');
  // My Chart's portrait opens a lens straight away.
  const { lens: requestedLens, t: requestedAt } = useLocalSearchParams<{ lens?: string; t?: string }>();
  useEffect(() => {
    if (requestedLens === 'vehicle' || requestedLens === 'road' || requestedLens === 'stoplight') setLens(requestedLens);
  }, [requestedLens, requestedAt]);
  const head = HEADINGS[lens];
  const [pinned, setPinned] = useState(false);
  const [focusCenter, setFocusCenter] = useState<string | null>(null);
  const onFocusCenter = useCallback((id: string, open: boolean) => setFocusCenter((cur) => nextFocus(cur, id, open)), []);
  // The Road and Stoplight bars name the card opened last. It is remembered with its lens, so another lens never shows it.
  const [openCardState, setOpenCardState] = useState<{ lens: Lens; title: string | null } | null>(null);
  const openCard = openCardState && openCardState.lens === lens ? openCardState.title : null;
  const onCardOpen = useCallback(
    (title: string, open: boolean, initial = false) => {
      // Opening a card that is not a center lets go of the lit center. A center card then lights itself again right after.
      if (open && !initial) setFocusCenter(null);
      setOpenCardState((cur) => ({ lens, title: nextOpenCard(cur && cur.lens === lens ? cur.title : null, title, open, initial) }));
    },
    [lens],
  );
  // The section chips pin once the "In this reading" row has scrolled out of view, and the lit chip follows the reading.
  const contentsBottom = useRef(0);
  const track = useRef<(() => void) | null>(null);
  const onScrollY = useCallback((y: number) => {
    const p = contentsBottom.current > 0 && y > contentsBottom.current;
    setPinned((prev) => (prev === p ? prev : p));
    if (p) track.current?.();
  }, []);
  const scrollRef = useRef<ScrollView>(null);
  const scrollOffset = useRef(0);
  const [refresher, setRefresher] = useState<{ run: () => Promise<void> } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try { await refresher?.run(); } finally { setRefreshing(false); }
  }, [refresher]);

  return (
    <ReadingLensProvider value={lens}>
    <ReadingCardOpenProvider value={onCardOpen}>
    <ReadingJumpProvider scrollRef={scrollRef} scrollOffset={scrollOffset} trackRef={track}>
    <Screen room={READING_ROOM[lens]}
      refreshing={refreshing}
      onRefresh={onRefresh}
      scrollRef={scrollRef}
      scrollOffset={scrollOffset}
      onScrollY={onScrollY}
      overlay={
        !pinned ? null
        : lens === 'vehicle' ? <StickyMiniBody focusId={focusCenter} />
        : lens === 'road' ? <StickyMiniRoad />
        : <StickyMiniWheel />
      }
    >
          <FadeIn>
            <View style={styles.header}>
              <LensLabel lens={lens}>{head.eyebrow}</LensLabel>
              <Text accessibilityRole="header" style={styles.title}>{head.title}</Text>
              <Text style={guidance}>{head.sub}</Text>
            </View>
          </FadeIn>
          <Segmented options={OPTIONS} value={lens} onChange={setLens} />
          <View onLayout={(e) => { contentsBottom.current = e.nativeEvent.layout.y + e.nativeEvent.layout.height; }}>
            <ReadingContents />
          </View>
          {lens === 'vehicle' ? (
            <VehicleReading onRefreshReady={setRefresher} onFocusCenter={onFocusCenter} />
          ) : lens === 'road' ? (
            <NumerologyReading onRefreshReady={setRefresher} />
          ) : (
            <StoplightReading onRefreshReady={setRefresher} />
          )}
    </Screen>
    </ReadingJumpProvider>
    </ReadingCardOpenProvider>
    </ReadingLensProvider>
  );
}

const styles = StyleSheet.create({
  header: { gap: 6, paddingTop: space.lg, paddingBottom: space.sm },
  eyebrow: { ...labelStyle },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 32, lineHeight: 40, color: colors.parchment },
  sub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchmentMuted },
});
