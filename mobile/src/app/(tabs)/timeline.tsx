import { yearRangeLabel } from '@/lib/teaser';
import { More } from '@/components/Mark';
import { useCallback, useMemo, useRef, useState } from 'react';
import { splitCurrentMonth, splitPersonalDays, splitWeek } from '@/lib/timelineMonths';
import { SkeletonCards } from '@/components/Skeleton';
import { router, type Href } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { Screen } from '@/components/Screen';
import { TimelinePinBar } from '@/components/TimelinePinBar';
import { datedRange, lunationGlyph, seasonReach } from '@/lib/timelineText';
import { pinnedMonthAt, showJumpToday, type PinSection } from '@/lib/timelinePin';
import { FadeIn } from '@/components/FadeIn';
import { GoldButton } from '@/components/GoldButton';
import { TransitLink } from '@/components/TransitLink';
import { select } from '@/lib/haptics';
import { ErrorState, LoadingState } from '@/components/StatusViews';
import { Segmented } from '@/components/Segmented';
import { aspectVerb, bodyName, houseTheme, natalName, ordinal } from '@/lib/skyText';
import { houseLine } from '@/lib/houseNames';
import { clockTime, keepEnd } from '@/lib/copyText';
import { LENS_TEXT, LensIcon, TIMING_LABEL, SignalMarker, type LensName, type SignalKind } from '@/components/Lens';
import { SpineAxis, SpineRow, type SpineSeason } from '@/components/TimeSpine';
import { SignalRibbon } from '@/components/SignalRibbon';
import { RoadArt } from '@/components/RoadArt';
import { RoadHero } from '@/components/RoadHero';
import { monthMarks, ROAD_HEIGHT, ROAD_WIDTH, trailsFor } from '@/lib/roadHero';
import type { ActiveSeason, CycleWindow, TimelineEvent, TimelineKind, TimelineResult } from '@/lib/timelineTypes';
import { useTimeline } from '@/lib/useTimeline';
import { OfflineNote } from '@/components/OfflineNote';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, fonts, radius, space, themes, TOUCH } from '@/theme/tokens';
import { animateLayout } from '@/lib/motion';
import { Chevron } from '@/components/Chevron';
import { LockIcon } from '@/components/LockIcon';
import { usePremium } from '@/lib/usePremium';
import { isEventLocked, isLaterMonthLocked } from '@/lib/timelineLock';
import { PremiumGate } from '@/components/PremiumGate';
import { dayTitleOf, RoadDayBlock, StoplightDayBlock, VehicleDayBlock } from '@/components/DayLenses';
import { RoadToday } from '@/components/RoadToday';
import { VehicleToday } from '@/components/VehicleToday';
import { roadDayFor } from '@/lib/roadDay';

const T = themes.timeline;

/** A month takes the pinned bar over this far before its header reaches the top, so the bar never reads "Timeline" while a month is on screen. */
const BAR_HEIGHT = 120;
/** Slow transits shown before "Show all": the tightest few, since the list is sorted that way. */
const SEASONS_SHOWN = 3;

/** Timeline lenses. Vehicle shows the Sun's gate changes and the Moon's channel-completing days. */
type TimelineLens = 'all' | 'vehicle' | 'road' | 'stoplight';

const LENS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'vehicle', label: 'Vehicle', icon: <LensIcon lens="vehicle" size={13} /> },
  { value: 'road', label: 'Road', icon: <LensIcon lens="road" size={13} /> },
  { value: 'stoplight', label: 'Stoplight', icon: <LensIcon lens="stoplight" size={13} /> },
] as const;

const KIND_LABEL: Record<TimelineKind, string> = {
  lunation: 'Moon phase',
  eclipse: 'Eclipse',
  station: 'Station',
  ingress: 'Sign change',
  transit: 'Transit',
  return: 'Return',
  gate: 'Gate change',
};

const KIND_GLYPH: Record<TimelineKind, string> = {
  lunation: '☽',
  eclipse: '◉',
  station: '℞',
  ingress: '→',
  transit: '✦',
  return: '↻',
  gate: '◆',
};

/** Each event's icon takes its lens color: gates are the Vehicle, everything in the sky is the Stoplight. */
const KIND_COLOR: Record<TimelineKind, string> = {
  lunation: LENS_TEXT.stoplight,
  eclipse: LENS_TEXT.stoplight,
  station: LENS_TEXT.stoplight,
  ingress: LENS_TEXT.stoplight,
  transit: LENS_TEXT.stoplight,
  return: LENS_TEXT.stoplight,
  gate: LENS_TEXT.vehicle,
};

const CONTACT_LABEL: Record<NonNullable<TimelineEvent['contact']>, string> = {
  electromagnetic: 'Completes your channel',
  companionship: 'A channel you hold',
  compromise: 'Compromise',
  amplified: 'Amplified',
  flavor: 'Adds a flavor',
};

const NATURE_KIND: Record<ActiveSeason['nature'], SignalKind> = { flow: 'flow', friction: 'friction', neutral: 'neutral' };

function NatureTag({ nature }: { nature: ActiveSeason['nature'] }) {
  return (
    <View style={styles.natureTag}>
      <SignalMarker kind={NATURE_KIND[nature]} size={14} />
      <Text style={styles.natureWord}>{TIMING_LABEL[NATURE_KIND[nature]]}</Text>
    </View>
  );
}

function numLabel(n: number): string {
  if (n === 11) return '11/2';
  if (n === 22) return '22/4';
  if (n === 33) return '33/6';
  return String(n);
}

function parseDay(isoDay: string): Date {
  const [y, m, d] = isoDay.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

function shortDate(isoDay: string): string {
  return parseDay(isoDay).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function longDate(isoDay: string): string {
  return keepEnd(parseDay(isoDay).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }));
}

/** "December 28", kept on one line. Today does not need its weekday. */
function monthDay(isoDay: string): string {
  return parseDay(isoDay).toLocaleDateString(undefined, { month: 'long', day: 'numeric' }).replace(/ /g, '\u00A0');
}

function localKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function timeOf(at: string): string {
  return clockTime(new Date(at));
}

/** The Moon leaves a gate within hours, so it gets a clock time; the Sun gets a date. */
function untilLabel(e: TimelineEvent): string {
  if (!e.until) return '';
  const end = new Date(e.until);
  if (e.body !== 'moon') return shortDate(localKey(end));
  const sameDay = localKey(end) === localKey(new Date(e.at));
  return sameDay ? timeOf(e.until) : `${shortDate(localKey(end))}, ${timeOf(e.until)}`;
}

function Panel({ children, label, lens }: { children: React.ReactNode; label: string; lens: LensName }) {
  return (
    <View style={styles.panel}>
      <View style={styles.panelHead}>
        <LensIcon lens={lens} size={13} />
        <Text accessibilityRole="header" style={styles.panelLabel}>{label}</Text>
      </View>
      {children}
    </View>
  );
}

function YearCard({ data }: { data: TimelineResult }) {
  const today = data.personal[0];
  const py = today?.year;
  const meaning = py ? data.numberMeanings[py] : undefined;
  const p = data.profection;
  return (
    <FadeIn>
      <Panel label="Your year" lens="road">
        <View style={styles.block}>
          <Text style={styles.blockTitle}>
            Lord of the Year: {bodyName(p.lord)}
          </Text>
          <Text style={styles.blockBody}>
            {houseLine(p.house)}, in {p.sign}. Active from{' '}
            {yearRangeLabel(p.startsOn, p.endsOn, (d, withYear) =>
              d.toLocaleDateString(undefined, withYear ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' }).replace(/ /g, '\u00A0'))}
            .
          </Text>
        </View>
        {py ? (
          <View style={styles.block}>
            <Text style={styles.blockTitle}>
              Personal Year {numLabel(py)}{meaning ? ` · ${meaning.word}` : ''}
            </Text>
            <Text style={styles.blockBody}>
              {meaning ? `${meaning.line} ` : ''}Personal Month {numLabel(today!.month)}. Universal Year {numLabel(data.universalYear)}.
            </Text>
          </View>
        ) : null}
        {/* A plain summary, so "Your year ahead" is the card's one call to action. The full cycles are in Readings. */}
        <View style={styles.block}>
          <Text style={styles.blockTitle}>
            Pinnacle {numLabel(data.pinnacle.current.number)} · Challenge {numLabel(data.challenge.current.number)}
          </Text>
          <Text style={styles.blockBody}>{cyclesLine(data.pinnacle.current, data.challenge.current)}</Text>
        </View>
        <GoldButton label="Your year ahead" mark="next" variant="ghost" onPress={() => router.push('/year' as Href)} />
      </Panel>
    </FadeIn>
  );
}

/** "Reflection and Inner Development" → "Reflection and inner development". */
function sentenceCase(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();
}

/** "Reflection and inner development. Both run until Sep 30, 2031." when they end together, else one line each. */
function cyclesLine(p: CycleWindow, c: CycleWindow): string {
  if (p.endsOn && p.endsOn === c.endsOn) {
    const until = parseDay(p.endsOn).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    return `${p.theme ? `${sentenceCase(p.theme)}. ` : ''}Both run until ${until}.`;
  }
  return `${cycleUntil('Pinnacle', p)} ${cycleUntil('Challenge', c)}`;
}

/** "Pinnacle 7, Expansion, until Mar 3, 2031." or "Challenge 1 from age 54 onward." */
function cycleUntil(name: string, c: CycleWindow): string {
  const theme = c.theme ? `, ${sentenceCase(c.theme)},` : '';
  return c.endsOn
    ? `${name} ${numLabel(c.number)}${theme} until ${parseDay(c.endsOn).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}.`
    : `${name} ${numLabel(c.number)}${theme} from age ${c.startAge} onward.`;
}

function spineSeason(s: ActiveSeason, i: number): SpineSeason {
  const reaches = seasonReach(s.exactAt, s.closest, new Date());
  return {
    key: `${s.body}-${s.natal}-${s.aspect}-${i}`,
    title: `${bodyName(s.body)} ${aspectVerb(s.aspect)} your ${natalName(s.natal)}`,
    nature: NATURE_KIND[s.nature],
    windowStart: s.windowStart,
    windowEnd: s.windowEnd,
    exactAt: s.exactAt,
    lord: s.lord,
    meta: `In effect ${datedRange(s.windowStart, s.windowEnd, new Date())}. ${reaches}.`,
  };
}

/**
 * The contact a gate change makes with your chart, always on the line under the title, naming the
 * channel when there is one: "Completes your Channel 20–57", "Part of your Channel 38–28".
 */
export function contactNote(contact: TimelineEvent['contact'], channel?: string): string | null {
  if (!contact) return null;
  // Word joiners either side of the dash keep "5–15" on one line.
  const ch = channel ? channel.replace('-', '\u2060–\u2060') : null;
  if (contact === 'electromagnetic' && ch) return `Completes your Channel\u00A0${ch}`;
  if (contact === 'companionship' && ch) return `Part of your Channel\u00A0${ch}`;
  return CONTACT_LABEL[contact];
}

/** "Moon enters Gate 57: completes your Channel 20-57" → "Moon enters Gate 57"; the channel moves to the line under. */
export function gateTitle(title: string): string {
  return title.replace(/:\s.*$/, '');
}

/** One event as a row inside its day's card: icon, title, then one small line with the time, the kind and any tags. */
function EventRow({ e, open, onToggle, locked, future, first }: { e: TimelineEvent; open: boolean; onToggle: () => void; locked: boolean; future: boolean; first: boolean }) {
  const flags: string[] = [];
  if (e.lord) flags.push('★ Lord of the Year');
  if (e.profectedHouse) flags.push('⌂ Your profected house');
  const contact = e.kind === 'gate' ? contactNote(e.contact, e.channel) : null;
  const title = e.kind === 'gate' ? gateTitle(e.title) : e.title;
  return (
    <View>
    <Pressable
      onPress={onToggle}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={
        locked
          ? `${timeOf(e.at)}. ${title}. ${open ? 'The explanation is part of Premium. Subscriptions are not open yet.' : 'Part of Premium. Double tap to learn more.'}`
          : `${timeOf(e.at)}. ${title}${contact ? `, ${contact}` : ''}. ${open ? e.detail : 'Double tap for details.'}`
      }
      style={({ pressed }) => [styles.event, !first && styles.eventDivider, pressed && styles.eventPressed]}
    >
      <View style={styles.eventHead}>
        <Text style={[styles.eventGlyph, { color: KIND_COLOR[e.kind] }]}>{e.kind === 'lunation' ? lunationGlyph(e.title) : KIND_GLYPH[e.kind]}</Text>
        <View style={styles.eventTitleWrap}>
          <Text style={styles.eventTitle}>{keepEnd(title)}</Text>
          <View style={styles.eventMeta}>
            <Text style={styles.eventKind}>{timeOf(e.at)} · {KIND_LABEL[e.kind]}</Text>
            {e.kind === 'transit' || e.kind === 'return' ? <NatureTag nature={e.nature} /> : null}
            {contact ? <Text style={styles.eventKind}>{contact}</Text> : null}
            {flags.length ? <Text style={styles.eventFlags}>{flags.join('  ')}</Text> : null}
          </View>
        </View>
        {locked ? <View style={styles.lockWrap}><LockIcon size={18} /></View> : <Chevron open={open} style={styles.chevron} />}
      </View>
      {open && locked ? (
        <View style={styles.eventBody}>
          <View style={styles.lockedBox}>
            <LockIcon size={18} />
            <Text style={styles.lockedText}>{future ? 'Looking ahead past today is part of Premium: the full meaning of every future event. Subscriptions are not open yet.' : 'The explanation of this transit is part of Premium. Subscriptions are not open yet.'}</Text>
          </View>
          <GoldButton label="See what Premium includes" variant="ghost" onPress={() => router.push('/premium' as Href)} />
        </View>
      ) : null}
      {open && !locked ? (
        <View style={styles.eventBody}>
          <Text style={styles.blockBody}>{e.detail}</Text>
          {e.kind === 'gate' && e.until ? (
            <Text style={styles.blockBody}>
              Line {e.line} on entering. The {e.body === 'moon' ? 'Moon' : 'Sun'} stays in Gate {e.gate} until {untilLabel(e)}.
            </Text>
          ) : null}
          {e.house ? (
            <Text style={styles.blockBody}>
              Your {ordinal(e.house)} house: {houseTheme(e.house)}
            </Text>
          ) : null}
          {e.windowStart && e.windowEnd ? (
            <Text style={styles.blockBody}>
              Within 3° from {shortDate(e.windowStart)} to {shortDate(e.windowEnd)}
              {e.peakStart && e.peakEnd ? `; within 1° from ${shortDate(e.peakStart)} to ${shortDate(e.peakEnd)}` : ''}.
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
    {/* Outside the row's own button, so VoiceOver finds it too. */}
    {open && !locked ? (
      <View style={styles.eventLink}>
        <TransitLink body={e.body} natal={e.natal} aspect={e.aspect} windowStart={e.windowStart} windowEnd={e.windowEnd} />
      </View>
    ) : null}
    </View>
  );
}

export default function Timeline() {
  const chart = useT3DStore((s) => s.chart);
  const premium = usePremium();
  const { data, error, loading, refreshing, refresh, retry, offline, savedAt } = useTimeline(chart?.leadId, 60);
  const [lens, setLens] = useState<TimelineLens>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  /** The day tapped in the ribbon at the top (0 is today). The Vehicle reading follows it. */
  const [selectedDay, setSelectedDay] = useState(0);
  const [showAllPersonal, setShowAllPersonal] = useState(false);
  /** The Personal Day row that is open, by date. */
  const [openPersonal, setOpenPersonal] = useState<string | null>(null);
  const [showAllSeasons, setShowAllSeasons] = useState(false);
  const [openMonths, setOpenMonths] = useState<string[]>([]);

  // Where each month's block sits on the page, so a pinned bar can name the month being read.
  const scrollRef = useRef<ScrollView>(null);
  const sectionBox = useRef(new Map<string, { y: number; h: number; more: boolean }>());
  const moreY = useRef(0);
  const [pinMonth, setPinMonth] = useState<string | null>(null);
  const [jumpVisible, setJumpVisible] = useState(false);
  const onSectionLayout = (key: string, more: boolean) => (e: LayoutChangeEvent) => {
    sectionBox.current.set(key, { y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height, more });
  };
  const absSections = (): PinSection[] =>
    [...sectionBox.current.entries()]
      .map(([key, b]) => ({ key, top: b.y + (b.more ? moreY.current : 0), headHeight: -BAR_HEIGHT, bottom: b.y + (b.more ? moreY.current : 0) + b.h }))
      .sort((a, b) => a.top - b.top);
  const listTop = (): number | null => {
    const b = sectionBox.current.get('now');
    return b ? b.y : null;
  };
  const onScrollY = useCallback((y: number) => {
    const key = pinnedMonthAt(absSections(), y);
    setPinMonth((prev) => (prev === key ? prev : key));
    const jump = showJumpToday(y, listTop());
    setJumpVisible((prev) => (prev === jump ? prev : jump));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const jumpToday = () => {
    const top = listTop();
    if (top !== null) scrollRef.current?.scrollTo({ y: Math.max(0, top - space.md), animated: true });
  };

  const groups = useMemo(() => {
    if (!data) return [];
    // One filter row: the lens row. Stoplight lists the sky, Vehicle lists gate changes, All lists both.
    const byDay = new Map<string, TimelineEvent[]>();
    for (const e of data.events) {
      if (lens === 'stoplight' && e.kind === 'gate') continue;
      if (lens === 'vehicle' && e.kind !== 'gate') continue;
      const key = localKey(new Date(e.at));
      const list = byDay.get(key) ?? [];
      list.push(e);
      byDay.set(key, list);
    }
    return [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [data, lens]);

  const split = useMemo(() => splitCurrentMonth(groups, localKey(new Date())), [groups]);
  const thisYear = new Date().getFullYear();
  const monthTitle = (key: string) => {
    const d = parseDay(`${key}-01`);
    const name = d.toLocaleDateString(undefined, { month: 'long' });
    return d.getFullYear() === thisYear ? name : `${name} ${d.getFullYear()}`;
  };
  const nowMonthKey = localKey(new Date()).slice(0, 7);
  // The first block is stored as 'now'; the month it shows is this month.
  const pinMonthKey = pinMonth === 'now' || pinMonth === null ? nowMonthKey : pinMonth;
  const dayCount = (key: string) => groups.filter(([d]) => d.startsWith(key)).length;
  const personalSplit = useMemo(() => (data ? splitPersonalDays(data.personal, localKey(new Date())) : { week: [], rest: [] }), [data]);
  const weekSplit = useMemo(() => splitWeek(split.now, localKey(new Date())), [split]);
  const visibleGroups = weekSplit.week;
  const restDays = weekSplit.rest.length;
  const laterDays = split.later.length + restDays;
  const toggleMonth = (key: string) => {
    animateLayout();
    setOpenMonths((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
    setOpenId(null);
  };


  const dayTitle = (iso?: string) => (iso ? parseDay(iso).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : 'that day');

  const personalByDate = useMemo(() => {
    const m = new Map<string, number>();
    data?.personal.forEach((p) => m.set(p.date, p.day));
    return m;
  }, [data]);

  const renderDay = ([day, events]: [string, TimelineEvent[]]) => (
              <View key={day} style={styles.day}>
                <View style={styles.dayHead}>
                  <View style={[styles.node, day === localKey(new Date()) && styles.nodeFirst]} />
                  <Text accessibilityRole="header" style={styles.dayTitle}>{day === localKey(new Date()) ? `Today, ${monthDay(day)}` : longDate(day)}</Text>
                  {lens === 'all' && personalByDate.get(day) ? (
                    <Text style={styles.dayBadge}>Personal Day {numLabel(personalByDate.get(day)!)}</Text>
                  ) : null}
                </View>
                <View style={styles.dayCard}>
                {events.map((e, i) => (
                  <EventRow
                    key={e.id}
                    first={i === 0}
                    e={e}
                    open={openId === e.id}
                    locked={isEventLocked(e.kind, day, localKey(new Date()), premium)}
                    future={day > localKey(new Date())}
                    onToggle={() => { animateLayout(); setOpenId(openId === e.id ? null : e.id); }}
                  />
                ))}
                </View>
              </View>
  );

  const { width } = useWindowDimensions();
  const todayKey = localKey(new Date());
  const trails = useMemo(() => (data ? trailsFor(data.seasons, todayKey) : []), [data, todayKey]);
  const months = useMemo(() => monthMarks(todayKey), [todayKey]);
  return (
    <Screen room="road"
      hero={<RoadArt trails={trails} months={months} width={width} />}
      heroHeight={(ROAD_HEIGHT * width) / ROAD_WIDTH}
      refreshing={refreshing}
      onRefresh={refresh}
      scrollRef={scrollRef}
      onScrollY={onScrollY}
      overlay={
        lens !== 'road' && data && (pinMonth || jumpVisible) ? (
          <TimelinePinBar
            month={pinMonth ? monthTitle(pinMonthKey) : null}
            detail={pinMonth ? `${dayCount(pinMonthKey)} ${dayCount(pinMonthKey) === 1 ? 'day' : 'days'} with events` : null}
            onJumpToday={jumpVisible ? jumpToday : null}
          />
        ) : null
      }
    >
      <RoadHero seasons={data ? data.seasons : null} trails={trails} width={width} />

      {loading && !data ? (
        <SkeletonCards label="Reading the sky…" />
      ) : error && !data ? (
        <ErrorState message={error} onRetry={retry} />
      ) : data ? (
        <>
          {offline ? <OfflineNote savedAt={savedAt} /> : null}
          <FadeIn delay={40}>
            <SignalRibbon data={data} onSelectDay={setSelectedDay} premium={premium} />
          </FadeIn>
          <FadeIn delay={60}>
            <Segmented
              options={LENS_OPTIONS}
              value={lens}
              onChange={(l) => { setLens(l); setOpenId(null); }}
              compact
              fitLabels
            />
          </FadeIn>
          {/* Today's own readings live on the Today tab, so here they appear only for a day ahead picked in the ribbon. */}
          {selectedDay > 0 && (lens === 'all' || lens === 'road') ? (
            <FadeIn><RoadDayBlock data={data} selectedDay={selectedDay} premium={premium} /></FadeIn>
          ) : null}
          {selectedDay > 0 && (lens === 'all' || lens === 'stoplight') ? (
            <FadeIn><StoplightDayBlock data={data} selectedDay={selectedDay} premium={premium} /></FadeIn>
          ) : null}
          {selectedDay > 0 && lens === 'vehicle' ? (
            <FadeIn><VehicleDayBlock data={data} selectedDay={selectedDay} premium={premium} /></FadeIn>
          ) : null}

          {/* Under All the road above already shows the slow transits, so this is one line to the full list. */}
          {lens === 'all' && data.seasons.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`See all ${data.seasons.length} slow transits`}
              onPress={() => { select(); animateLayout(); setLens('stoplight'); }}
              style={({ pressed }) => [styles.showMore, pressed && { opacity: 0.7 }]}
            >
              <More style={styles.showMoreText}>See all {data.seasons.length} slow transits</More>
            </Pressable>
          ) : null}

          {lens === 'stoplight' && data.seasons.length > 0 ? (
            <FadeIn delay={100}>
              <Panel label="Slow transits in effect" lens="stoplight">
                <SpineAxis from={localKey(new Date(data.from))} to={localKey(new Date(data.to))} fromLabel="Today" toLabel={shortDate(localKey(new Date(data.to)))} />
                {(showAllSeasons ? data.seasons : data.seasons.slice(0, SEASONS_SHOWN)).map((s, i) => (
                  <SpineRow key={`${s.body}-${s.natal}-${s.aspect}-${i}`} s={spineSeason(s, i)} from={localKey(new Date(data.from))} to={localKey(new Date(data.to))} />
                ))}
                {data.seasons.length > SEASONS_SHOWN ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: showAllSeasons }}
                    accessibilityLabel={showAllSeasons ? 'Show fewer slow transits' : `Show all ${data.seasons.length} slow transits`}
                    onPress={() => { select(); animateLayout(); setShowAllSeasons((v) => !v); }}
                    style={styles.showMore}
                  >
                    <Text style={styles.showMoreText}>{showAllSeasons ? 'Show fewer' : `Show all ${data.seasons.length}`}</Text>
                  </Pressable>
                ) : null}
                <Text style={styles.footnote}>
                  Each bar runs from when the planet comes within 3° of your chart to when it leaves; a faded end means it began earlier or carries on later. The dark mark is the exact day, and a transit that never reaches exact shows its closest pass. ★ marks your Lord of the Year.
                </Text>
              </Panel>
            </FadeIn>
          ) : null}

          {lens === 'all' || lens === 'road' ? <YearCard data={data} /> : null}

          {lens === 'road' ? (
            <Panel label="Your Personal Days" lens="road">
              {(showAllPersonal ? [...personalSplit.week, ...personalSplit.rest] : personalSplit.week).map((d) => (
                <View key={d.date}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: openPersonal === d.date }}
                    accessibilityLabel={`${shortDate(d.date)}, Personal Day ${numLabel(d.day)}. ${openPersonal === d.date ? 'Expanded.' : 'Double tap to read this day.'}`}
                    onPress={() => { select(); animateLayout(); setOpenPersonal((cur) => (cur === d.date ? null : d.date)); }}
                    style={({ pressed }) => [styles.personalRow, pressed && { opacity: 0.8 }]}
                  >
                    <Text style={styles.personalDate}>{shortDate(d.date)}</Text>
                    <View style={styles.personalRight}>
                      <Text style={styles.dayBadge}>Personal Day {numLabel(d.day)}</Text>
                      <Chevron open={openPersonal === d.date} style={styles.personalChevron} />
                    </View>
                  </Pressable>
                  {openPersonal === d.date ? (
                    d.date !== localKey(new Date()) && !premium ? (
                      <PremiumGate
                        title={`Your Personal Day on ${dayTitleOf(d.date)}`}
                        detail="Today's Personal Day reading is free. Look ahead with Premium: the theme, where to lean in and what to watch, for each day."
                      />
                    ) : (() => {
                      const rd = roadDayFor(data, data.personal.findIndex((p) => p.date === d.date));
                      return rd ? <RoadToday day={rd} dayLabel={d.date === localKey(new Date()) ? null : dayTitleOf(d.date)} /> : (
                        <Text style={styles.footnote}>The full reading for this day is not saved on this phone yet. Pull down to refresh the Timeline.</Text>
                      );
                    })()
                  ) : null}
                </View>
              ))}
              {personalSplit.rest.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: showAllPersonal }}
                  onPress={() => { animateLayout(); setShowAllPersonal((v) => !v); }}
                  style={({ pressed }) => [styles.showMore, pressed && { opacity: 0.8 }]}
                >
                  <Text style={styles.showMoreText}>{showAllPersonal ? 'Show less' : 'Show more'}</Text>
                </Pressable>
              ) : null}
              <Text style={styles.footnote}>Tap a day to read it. Pick Stoplight to see the sky events.</Text>
            </Panel>
          ) : null}

          {lens === 'road' ? null : (
          <>
          {/* Picking Vehicle asks for the gates, so today's gate card stays here (under All it would repeat Today). */}
          {lens === 'vehicle' && selectedDay === 0 ? (
            data.gateToday && data.gateToday.gates.length > 0 ? (
              <>
                <VehicleToday data={data.gateToday} />
                <Text style={styles.sub}>Coming up: the Sun in every new gate, and the days the Moon completes one of your channels.</Text>
              </>
            ) : (
              <Text style={styles.sub}>The Sun in every new gate, and the days the Moon completes one of your channels.</Text>
            )
          ) : null}

          {groups.length === 0 ? (
            <Text style={styles.sub}>
              {lens === 'vehicle'
                ? 'No gate changes to show. Your Human Design gates may be missing, so recalculate your chart.'
                : 'Nothing to show over the next 60 days.'}
            </Text>
          ) : (
            <View onLayout={onSectionLayout('now', false)} style={styles.monthBlock}>
              <View style={[styles.monthHead, styles.weekHead]}>
                {/* The pinned bar already names the month, so the heading just says which part of it this is. */}
                <Text accessibilityRole="header" style={styles.monthName}>This week</Text>
              </View>
              {visibleGroups.length === 0 ? (
                <Text style={styles.sub}>Nothing this week.</Text>
              ) : (
                visibleGroups.map((g) => renderDay(g))
              )}
            </View>
          )}

          {laterDays > 0 ? (
            <View style={styles.moreWrap} onLayout={(e) => { moreY.current = e.nativeEvent.layout.y; }}>
              {restDays > 0 ? (
                <View style={styles.monthBlock} onLayout={onSectionLayout(nowMonthKey, true)}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: openMonths.includes(nowMonthKey) }}
                    accessibilityLabel={`Rest of ${monthTitle(nowMonthKey)}, ${restDays} ${restDays === 1 ? 'day' : 'days'} with events. ${openMonths.includes(nowMonthKey) ? 'Expanded.' : 'Double tap to open.'}`}
                    onPress={() => toggleMonth(nowMonthKey)}
                    style={({ pressed }) => [styles.monthBtn, pressed && { opacity: 0.8 }]}
                  >
                    <Text style={styles.monthName}>Rest of {monthTitle(nowMonthKey)}</Text>
                    <Text style={styles.monthCount}>{restDays} {restDays === 1 ? 'day' : 'days'}</Text>
                    <Chevron open={openMonths.includes(nowMonthKey)} style={styles.monthChevron} />
                  </Pressable>
                  {openMonths.includes(nowMonthKey) ? weekSplit.rest.map((g) => renderDay(g)) : null}
                </View>
              ) : null}
              {split.laterMonths.map((key) => {
                    const open = openMonths.includes(key);
                    const days = split.later.filter(([d]) => d.startsWith(key));
                    return (
                      <View key={key} style={styles.monthBlock} onLayout={onSectionLayout(key, true)}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityState={{ expanded: open }}
                          accessibilityLabel={`${monthTitle(key)}, ${days.length} ${days.length === 1 ? 'day' : 'days'} with events. ${open ? 'Expanded.' : 'Double tap to open.'}`}
                          onPress={() => toggleMonth(key)}
                          style={({ pressed }) => [styles.monthBtn, pressed && { opacity: 0.8 }]}
                        >
                          <Text style={styles.monthName}>{monthTitle(key)}</Text>
                          <Text style={styles.monthCount}>{days.length} {days.length === 1 ? 'day' : 'days'}</Text>
                          {isLaterMonthLocked(premium) ? <LockIcon size={18} /> : <Chevron open={open} style={styles.monthChevron} />}
                        </Pressable>
                        {open ? (
                          isLaterMonthLocked(premium) ? (
                            <PremiumGate title={`${monthTitle(key)} and later months`} detail="The rest of this month is free. Look further ahead with Premium: every sky event and gate change, month by month." />
                          ) : days.map((g) => renderDay(g))
                        ) : null}
                      </View>
                    );
                  })}
            </View>
          ) : null}

          </>
          )}

          <Text style={styles.reminder}>{data.reminder}</Text>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  moreWrap: { gap: space.md },
  monthBlock: { gap: space.md },
  monthHead: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md },
  monthBtn: {
    minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.sm,
    paddingHorizontal: space.md, borderRadius: radius.md,
    backgroundColor: T.surface,
  },
  /** Not inside a panel, so it lines up with the page. */
  weekHead: { paddingHorizontal: 0 },
  monthName: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 20, color: colors.parchment },
  monthCount: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted },
  monthChevron: { fontFamily: fonts.bodyBold, fontSize: 24, lineHeight: 26, color: colors.parchmentMuted },
  showMore: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  showMoreText: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.parchment },
  sub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  center: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl },
  error: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.danger, textAlign: 'center' },
  panel: {
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    backgroundColor: T.surface,
  },
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  panelLabel: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 26, color: colors.parchment },
  natureTag: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  natureWord: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.parchmentMuted },
  block: { gap: 4 },
  blockTitle: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment },
  blockBody: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  footnote: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
  day: { gap: space.sm, marginTop: space.sm, marginLeft: 8, paddingLeft: 18, borderLeftWidth: 2, borderLeftColor: 'rgba(31,138,77,0.55)' },
  dayHead: { gap: 2 },
  node: { position: 'absolute', left: -28, top: 7, width: 14, height: 14, borderRadius: 7, backgroundColor: colors.obsidian, borderWidth: 3, borderColor: '#1F8A4D' },
  nodeFirst: { backgroundColor: colors.gold, borderColor: colors.gold },
  dayTitle: { fontFamily: fonts.bodyBold, fontSize: 20, color: colors.parchment },
  personalRow: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  personalRight: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  personalChevron: { fontFamily: fonts.bodyBold, fontSize: 22, lineHeight: 24, color: colors.parchmentMuted },
  personalDate: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment },
  dayBadge: { fontFamily: fonts.bodyMedium, fontSize: 13, letterSpacing: 0.3, color: colors.parchmentMuted },
  /** One card per day; its events are rows inside it, split by a fine rule. */
  dayCard: { borderRadius: radius.md, backgroundColor: T.surface, overflow: 'hidden' },
  event: { gap: 6, minHeight: TOUCH, paddingVertical: 12, paddingHorizontal: space.md },
  eventDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: T.rule },
  eventPressed: { backgroundColor: T.raised },
  eventMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 2 },
  eventHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  eventGlyph: { width: 24, fontSize: 17, textAlign: 'center' },
  eventTitleWrap: { flex: 1, gap: 2 },
  eventKind: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.parchmentMuted },
  eventTitle: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 23, color: colors.parchment },
  lockWrap: { width: 24, alignItems: 'center', justifyContent: 'center' },
  lockedBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: space.md, borderRadius: radius.md,
    backgroundColor: T.raised,
  },
  lockedText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: colors.parchment },
  chevron: { fontFamily: fonts.bodyBold, fontSize: 20, color: colors.parchmentMuted, width: 24, textAlign: 'center' },
  eventNature: { fontFamily: fonts.bodyMedium, fontSize: 13, letterSpacing: 0.3, color: colors.parchmentMuted },
  eventFlags: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.gold },
  eventBody: { gap: 6, paddingTop: 4 },
  eventLink: { paddingHorizontal: space.md, marginTop: -6 },
  reminder: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: colors.parchmentMuted,
    textAlign: 'center',
    marginTop: space.lg,
  },
});
