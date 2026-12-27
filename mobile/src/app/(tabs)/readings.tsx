import { memo, useCallback, useDeferredValue, useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { OpenerArt } from '@/components/OpenerArt';
import { ReadingOpener } from '@/components/ReadingOpener';
import { Segmented } from '@/components/Segmented';
import { LensIcon } from '@/components/Lens';
import { ReadingCardOpenProvider, ReadingContents, ReadingJumpProvider, ReadingLensProvider } from '@/components/ReadingBlocks';
import { NumerologyReading } from '@/components/readings/NumerologyReading';
import { StoplightReading } from '@/components/readings/StoplightReading';
import { StickyMiniBody } from '@/components/readings/StickyMiniBody';
import { StickyMiniRoad } from '@/components/readings/StickyMiniRoad';
import { StickyMiniWheel } from '@/components/readings/StickyMiniWheel';
import { VehicleReading } from '@/components/readings/VehicleReading';
import { nextFocus } from '@/lib/bodygraphFocus';
import { nextOpenCard } from '@/lib/pinnedBar';
import { OPENER_H, OPENER_W, openerLayout } from '@/lib/opener';
import { colors } from '@/theme/tokens';

const OPTIONS = [
  { value: 'vehicle', label: 'Vehicle', icon: (on: boolean) => <LensIcon lens="vehicle" size={13} color={on ? colors.obsidian : undefined} /> },
  { value: 'road', label: 'Road', icon: (on: boolean) => <LensIcon lens="road" size={13} color={on ? colors.obsidian : undefined} /> },
  { value: 'stoplight', label: 'Stoplight', icon: (on: boolean) => <LensIcon lens="stoplight" size={13} color={on ? colors.obsidian : undefined} /> },
] as const;

type Lens = (typeof OPTIONS)[number]['value'];

/** Each lens is its own room: its colour of light and its own geometry behind the reading. */
const READING_ROOM = { vehicle: 'readingVehicle', road: 'readingRoad', stoplight: 'readingStoplight' } as const;

interface BodyProps {
  lens: Lens;
  onRefreshReady: (r: { run: () => Promise<void> } | null) => void;
  onFocusCenter: (id: string, open: boolean) => void;
}

/** The long reading. Kept apart so a tap on the switch redraws the opener at once and the pages of text after it. */
const ReadingBody = memo(function ReadingBody({ lens, onRefreshReady, onFocusCenter }: BodyProps) {
  if (lens === 'vehicle') return <VehicleReading onRefreshReady={onRefreshReady} onFocusCenter={onFocusCenter} />;
  if (lens === 'road') return <NumerologyReading onRefreshReady={onRefreshReady} />;
  return <StoplightReading onRefreshReady={onRefreshReady} />;
});

export default function Readings() {
  const [lens, setLens] = useState<Lens>('vehicle');
  // My Chart's portrait opens a lens straight away.
  const { lens: requestedLens, t: requestedAt } = useLocalSearchParams<{ lens?: string; t?: string }>();
  useEffect(() => {
    if (requestedLens === 'vehicle' || requestedLens === 'road' || requestedLens === 'stoplight') setLens(requestedLens);
  }, [requestedLens, requestedAt]);
  // The switch and the glass answer the tap; the long text below follows a moment later.
  const reading = useDeferredValue(lens);
  const { width, height } = useWindowDimensions();
  const { lift } = openerLayout(width, height);
  const [pinned, setPinned] = useState(false);
  const [focusCenter, setFocusCenter] = useState<string | null>(null);
  const onFocusCenter = useCallback((id: string, open: boolean) => setFocusCenter((cur) => nextFocus(cur, id, open)), []);
  // The Road and Stoplight bars name the card opened last. It is remembered with its lens, so another lens never shows it.
  const [openCardState, setOpenCardState] = useState<{ lens: Lens; title: string | null } | null>(null);
  const openCard = openCardState && openCardState.lens === reading ? openCardState.title : null;
  const onCardOpen = useCallback(
    (title: string, open: boolean, initial = false) => {
      // Opening a card that is not a center lets go of the lit center. A center card then lights itself again right after.
      if (open && !initial) setFocusCenter(null);
      setOpenCardState((cur) => ({ lens: reading, title: nextOpenCard(cur && cur.lens === reading ? cur.title : null, title, open, initial) }));
    },
    [reading],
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
    <ReadingLensProvider value={reading}>
    <ReadingCardOpenProvider value={onCardOpen}>
    <ReadingJumpProvider scrollRef={scrollRef} scrollOffset={scrollOffset} trackRef={track}>
    <Screen room={READING_ROOM[lens]}
      hero={<OpenerArt lens={lens} width={width} lift={lift} />}
      heroHeight={(OPENER_H * width) / OPENER_W - lift}
      refreshing={refreshing}
      onRefresh={onRefresh}
      scrollRef={scrollRef}
      scrollOffset={scrollOffset}
      onScrollY={onScrollY}
      overlay={
        !pinned ? null
        : reading === 'vehicle' ? <StickyMiniBody focusId={focusCenter} />
        : reading === 'road' ? <StickyMiniRoad />
        : <StickyMiniWheel />
      }
    >
          <ReadingOpener lens={lens} />
          <Segmented options={OPTIONS} value={lens} onChange={setLens} />
          <View onLayout={(e) => { contentsBottom.current = e.nativeEvent.layout.y + e.nativeEvent.layout.height; }}>
            <ReadingContents />
          </View>
          <ReadingBody lens={reading} onRefreshReady={setRefresher} onFocusCenter={onFocusCenter} />
    </Screen>
    </ReadingJumpProvider>
    </ReadingCardOpenProvider>
    </ReadingLensProvider>
  );
}
