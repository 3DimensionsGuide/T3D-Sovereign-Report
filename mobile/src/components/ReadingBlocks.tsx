import { readMoreSplit } from '@/lib/readMore';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { LENS_COLOR, LensIcon, type LensName } from '@/components/Lens';
import { capFirst } from '@/lib/skyText';
import { curlyQuotes, keepEnd, openingParagraphs, readableParagraphs, sentences, summaryLine } from '@/lib/copyText';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarFade, EdgeFade } from '@/components/BarFade';
import { GoldButton } from '@/components/GoldButton';
import { ErrorState, LoadingState } from '@/components/StatusViews';
import { OfflineNote } from '@/components/OfflineNote';
import { labelStyle, colors, fonts, radius, space, themes, TOUCH } from '@/theme/tokens';
import { animateLayout } from '@/lib/motion';
import { Chevron } from '@/components/Chevron';

const T = themes.readings;

/**
 * Shared building blocks for the long-form readings (Vehicle, Road, Stoplight).
 * `accent` is the system colour: amber (Vehicle), emerald (Road), crimson (Stoplight).
 */

// ───────────── lens + jump-link context ─────────────

const LensContext = createContext<LensName>('vehicle');
export const ReadingLensProvider = LensContext.Provider;
export const useReadingLens = (): LensName => useContext(LensContext);

/** Lets a pinned bar hear which card was opened or closed, without every card passing a handler. */
const CardOpenContext = createContext<(title: string, open: boolean, initial?: boolean) => void>(() => undefined);
export const ReadingCardOpenProvider = CardOpenContext.Provider;

/**
 * "YOUR MACHINERY" becomes "Your machinery". A label already in mixed case is left as written, so names in it
 * ("Gate 20, Contemplation") keep their capitals.
 */
const sentence = (text: string): string => curlyQuotes(text === text.toUpperCase() ? capFirst(text.toLowerCase()) : text);

interface JumpEntry { id: string; title: string; ref: RefObject<View | null> }
interface JumpContextValue {
  entries: JumpEntry[];
  register: (entry: JumpEntry) => void;
  unregister: (id: string) => void;
  jumpTo: (id: string) => void;
  /** The section being read: the last one whose heading has passed under the pinned bar. */
  currentId: string | null;
}

const JumpContext = createContext<JumpContextValue>({ entries: [], register: () => undefined, unregister: () => undefined, jumpTo: () => undefined, currentId: null });

/** How far below the top of the reading a heading counts as "being read": the pinned bar's height plus a little. */
export const PINNED_SECTIONS_HEIGHT = 64;
/** A heading this far below the bar already counts, so the lit chip matches the heading at the top of the page. */
const READING_LINE = 72;

/** Keeps the list of sections on screen and scrolls to one when asked. */
export function ReadingJumpProvider({
  scrollRef, scrollOffset, trackRef, children,
}: {
  scrollRef: RefObject<ScrollView | null>;
  scrollOffset: MutableRefObject<number>;
  /** Filled with a function the screen calls as it scrolls, to work out which section is being read. */
  trackRef?: MutableRefObject<(() => void) | null>;
  children: ReactNode;
}) {
  const [entries, setEntries] = useState<JumpEntry[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const register = useCallback((entry: JumpEntry) => {
    setEntries((list) => (list.some((e) => e.id === entry.id) ? list : [...list, entry]));
  }, []);
  const unregister = useCallback((id: string) => {
    setEntries((list) => list.filter((e) => e.id !== id));
  }, []);
  const holdUntil = useRef(0);
  const jumpTo = useCallback((id: string) => {
    const entry = entries.find((e) => e.id === id);
    const scroller = scrollRef.current;
    if (!entry?.ref.current || !scroller) return;
    // Light the chosen chip at once and hold it while the page travels there. The last sections are too short to
    // reach the top of the page, so without this the chip that was tapped would never light.
    setCurrentId(id);
    holdUntil.current = Date.now() + 900;
    const host = scroller as unknown as { measureInWindow?: (cb: (x: number, y: number, w: number, h: number) => void) => void };
    if (typeof host.measureInWindow !== 'function') return;
    host.measureInWindow((_sx, scrollerTop) => {
      entry.ref.current?.measureInWindow((_x, top) => {
        const target = scrollOffset.current + (top - scrollerTop) - PINNED_SECTIONS_HEIGHT - 16;
        scroller.scrollTo({ y: Math.max(0, target), animated: true });
      });
    });
  }, [entries, scrollRef, scrollOffset]);
  // Which section is under the pinned bar. Headings are measured on screen, at most a few times a second.
  const lastTrack = useRef(0);
  const track = useCallback(() => {
    const now = Date.now();
    if (now < holdUntil.current || now - lastTrack.current < 120) return;
    lastTrack.current = now;
    const host = scrollRef.current as unknown as { measureInWindow?: (cb: (x: number, y: number) => void) => void } | null;
    if (!host?.measureInWindow || entries.length === 0) return;
    host.measureInWindow((_sx, scrollerTop) => {
      const tops: (number | null)[] = entries.map(() => null);
      let left = entries.length;
      entries.forEach((e, i) => {
        if (!e.ref.current) { left -= 1; return; }
        e.ref.current.measureInWindow((_x, top) => {
          tops[i] = top - scrollerTop;
          left -= 1;
          if (left > 0) return;
          let id: string | null = null;
          tops.forEach((t, j) => { if (t !== null && t <= PINNED_SECTIONS_HEIGHT + READING_LINE) id = entries[j]!.id; });
          setCurrentId((cur) => (cur === id ? cur : id));
        });
      });
    });
  }, [entries, scrollRef]);
  useEffect(() => {
    if (trackRef) trackRef.current = track;
  }, [trackRef, track]);
  const value = useMemo(() => ({ entries, register, unregister, jumpTo, currentId }), [entries, register, unregister, jumpTo, currentId]);
  return <JumpContext.Provider value={value}>{children}</JumpContext.Provider>;
}

/** A scrolling strip of the sections in the reading below. Tap one to jump to it. */
export function ReadingContents() {
  const { entries, jumpTo } = useContext(JumpContext);
  const lens = useReadingLens();
  if (entries.length < 3) return null;
  return (
    <View style={styles.contents}>
      <Text style={styles.contentsLabel}>In this reading</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.contentsStrip} contentContainerStyle={styles.contentsRow}>
        {entries.map((e) => (
          <Pressable
            key={e.id}
            accessibilityRole="button"
            accessibilityLabel={`Jump to ${e.title}`}
            onPress={() => jumpTo(e.id)}
            style={({ pressed }) => [styles.contentsChip, pressed && styles.pressed]}
          >
            <Text numberOfLines={1} style={styles.contentsChipText}>{e.title}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

/**
 * The sections of the reading, pinned under the status bar once the "In this reading" row has scrolled away.
 * The section being read is lit in gold, and its chip slides into view; tap any chip to jump there.
 * A small drawing of the lens sits at the left, as before.
 */
export function PinnedSections({ visual }: { visual: ReactNode }) {
  const { entries, jumpTo, currentId } = useContext(JumpContext);
  const lens = useReadingLens();
  const top = useSafeAreaInsets().top;
  const strip = useRef<ScrollView>(null);
  const xs = useRef(new Map<string, number>());
  useEffect(() => {
    const x = currentId ? xs.current.get(currentId) : undefined;
    if (x !== undefined) strip.current?.scrollTo({ x: Math.max(0, x - space.lg), animated: true });
  }, [currentId]);
  if (entries.length < 3) return null;
  return (
    <View style={[styles.pinned, { height: PINNED_SECTIONS_HEIGHT + top, paddingTop: top }]}>
      <View style={styles.pinnedVisual} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{visual}</View>
      <View style={styles.pinnedStrip}>
      <ScrollView ref={strip} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pinnedRow}>
        {entries.map((e) => {
          const on = e.id === currentId;
          return (
            <Pressable
              key={e.id}
              onLayout={(ev) => {
                const x = ev.nativeEvent.layout.x;
                xs.current.set(e.id, x);
                // The bar can appear in the middle of a jump, when the lit chip is already chosen.
                if (on) strip.current?.scrollTo({ x: Math.max(0, x - space.lg), animated: false });
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`Jump to ${e.title}${on ? ', reading now' : ''}`}
              onPress={() => jumpTo(e.id)}
              style={({ pressed }) => [styles.pinnedChip, on && styles.pinnedChipOn, pressed && styles.pressed]}
            >
              <Text numberOfLines={1} style={[styles.pinnedChipText, on && styles.pinnedChipTextOn]}>{e.title}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
        {/* Chips that scroll past either end fade out instead of being cut at a hard edge. */}
        <EdgeFade color={T.surface} side="left" />
        <EdgeFade color={T.surface} side="right" width={28} />
      </View>
      <BarFade color={T.surface} />
    </View>
  );
}

/**
 * A labelled passage, in short paragraphs so it reads in steps instead of as one wall. `opening` is the first passage
 * of an opened card: its first sentence is set larger, so the eye has one place to start. `pull` sets that sentence
 * in the serif italic instead. Only one line in each reading does that.
 */
export function Block({ label, text, opening = false, pull = false }: { label?: string; text: string | null | undefined; opening?: boolean; pull?: boolean }) {
  if (!text) return null;
  const words = curlyQuotes(text);
  const { lead, paragraphs } = pull && words.length <= 90 ? { lead: words, paragraphs: [] } // short enough to be the line, whole
    : pull || opening ? openingParagraphs(words) : readableParagraphs(words);
  return (
    <View style={[styles.block, pull && styles.pullBlock]}>
      {label ? <Text style={styles.blockLabel}>{sentence(label)}</Text> : null}
      {lead ? <Text style={pull ? [styles.pull, lead.length > 90 && styles.pullLong] : opening ? styles.opening : styles.lead}>{keepEnd(lead)}</Text> : null}
      {paragraphs.map((p, i) => (
        <Text key={i} style={styles.body}>{p}</Text>
      ))}
    </View>
  );
}

/** Two short facts that answer each other, side by side. Larger text puts one under the other. */
export function Pair({ items }: { items: readonly { label: string; text: string }[] }) {
  const { fontScale } = useWindowDimensions();
  return (
    <View style={[styles.pair, fontScale > 1.25 && styles.pairStacked]}>
      {items.map((it) => (
        <View key={it.label} accessible style={styles.pairItem}>
          <Text style={styles.blockLabel}>{sentence(it.label)}</Text>
          <Text style={styles.pairText}>{curlyQuotes(it.text)}</Text>
        </View>
      ))}
    </View>
  );
}

export function Bullets({ label, items }: { label: string; items: readonly string[] }) {
  if (!items.length) return null;
  return (
    <View style={styles.block}>
      <Text style={styles.blockLabel}>{sentence(label)}</Text>
      {items.map((t) => (
        <View key={t} style={styles.bulletRow}>
          <Text style={styles.bulletDot}>•</Text>
          <Text style={[styles.body, styles.bulletText]}>{curlyQuotes(t)}</Text>
        </View>
      ))}
    </View>
  );
}

/** A list of named things: the name, then where it sits or what it means on a line of its own. */
export function Facts({ items }: { items: readonly { name: string; detail: string }[] }) {
  return (
    <View style={styles.facts}>
      {items.map((t) => (
        <View key={t.name} accessible style={styles.fact}>
          <Text style={styles.factName}>{curlyQuotes(t.name)}</Text>
          <Text style={styles.factDetail}>{curlyQuotes(t.detail)}</Text>
        </View>
      ))}
    </View>
  );
}

export function Chips({ label, items }: { label: string; items: readonly string[] }) {
  if (!items.length) return null;
  return (
    <View style={styles.block}>
      <Text style={styles.blockLabel}>{sentence(label)}</Text>
      <View style={styles.chipWrap}>
        {items.map((t) => (
          <View key={t} style={styles.chip}>
            <Text style={styles.chipText}>{curlyQuotes(t)}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/** `chip` is the short name in the pinned bar, for a title too long to sit in a chip. */
export function SectionTitle({ eyebrow, title, note, chip }: { eyebrow: string; title: string; note?: string; chip?: string }) {
  const lens = useReadingLens();
  const jump = useContext(JumpContext);
  const ref = useRef<View>(null);
  const { register, unregister } = jump;
  useEffect(() => {
    register({ id: title, title: chip ?? title, ref });
    return () => unregister(title);
  }, [title, chip, register, unregister]);
  return (
    <View ref={ref} collapsable={false} style={styles.sectionHead}>
      <View style={styles.eyebrowRow}>
        <LensIcon lens={lens} size={11} />
        <Text style={styles.eyebrow}>{sentence(eyebrow)}</Text>
      </View>
      <Text accessibilityRole="header" style={styles.sectionTitle}>{keepEnd(title)}</Text>
      {note ? <ReadMoreNote text={note} /> : null}
    </View>
  );
}

/** A section intro: the opening sentences, with "Read more" for the rest of a long one. */
function ReadMoreNote({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const { short, rest } = readMoreSplit(curlyQuotes(text));
  if (!rest) return <Text style={styles.sub}>{curlyQuotes(text)}</Text>;
  return (
    <View>
      <Text style={styles.sub}>{open ? curlyQuotes(text) : short}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => { animateLayout(); setOpen((o) => !o); }}
        style={({ pressed }) => [styles.readMore, pressed && styles.pressed]}
      >
        <Text style={styles.readMoreText}>{open ? 'Show less' : 'Read more'}</Text>
      </Pressable>
    </View>
  );
}

/** A short paragraph set in from the edge, with the lens's colour beside it. */
export function NoteCard({ text }: { text: string }) {
  const lens = useReadingLens();
  return (
    <View style={[styles.note, { borderLeftColor: LENS_COLOR[lens] }]}>
      <Text style={styles.body}>{text}</Text>
    </View>
  );
}

export function Footnote({ text }: { text: string }) {
  return <Text style={styles.footnote}>{text}</Text>;
}

/** A card that opens to reveal the full interpretation. */
export function Accordion({
  accent, badge, badgeShape = 'circle', badgeColor, title, subtitle, srNote, defaultOpen = false, now = false, onOpenChange, children,
}: {
  accent: string;
  badge: ReactNode;
  /** The badge outline, when it should differ from the card's accent (Challenges: grey, the current one gold). */
  badgeColor?: string;
  /** Circle by default. A rounded square marks a Challenge, matching its drawing in the glossary. */
  badgeShape?: 'circle' | 'square';
  title: string;
  subtitle?: string | null;
  /** Read to screen readers only, for state the section heading shows on screen ("Defined.", "Open."). */
  srNote?: string;
  defaultOpen?: boolean;
  now?: boolean;
  /** Called with the new state each time the card is opened or closed by a tap. */
  onOpenChange?: (open: boolean) => void;
  /** Leave out for a card whose header already says everything: it shows whole, with no chevron. */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const reportOpen = useContext(CardOpenContext);
  // A card that starts open counts as the one being read until another is opened (the first on the page wins).
  useEffect(() => { if (defaultOpen) reportOpen(title, true, true); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (children == null) {
    return (
      <View style={[styles.card, now && styles.cardNow]} accessible accessibilityLabel={`${title}. ${srNote ? `${srNote} ` : ''}${subtitle ?? ''}`}>
        <View style={[styles.cardHead, now && styles.cardHeadNow]}>
          <View style={[styles.badge, badgeShape === 'square' && styles.badgeSquare, { borderColor: badgeColor ?? accent }]}>
            {typeof badge === 'string' ? (
              <Text style={[styles.badgeText, [...badge].length >= 3 && styles.badgeTextLong]} numberOfLines={1} adjustsFontSizeToFit>{badge}</Text>
            ) : badge}
          </View>
          <View style={styles.headText}>
            {now ? <Text style={styles.nowTag}>Active now</Text> : null}
            <Text style={styles.cardTitle}>{curlyQuotes(title)}</Text>
            {subtitle ? <Text style={styles.cardSub}>{curlyQuotes(subtitle)}</Text> : null}
          </View>
        </View>
      </View>
    );
  }
  return (
    <View style={[styles.card, now && styles.cardNow]}>
      <Pressable
        onPress={() => { animateLayout(); setOpen(!open); reportOpen(title, !open); onOpenChange?.(!open); }}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${title}. ${srNote ? `${srNote} ` : ''}${subtitle ?? ''}${now ? ' Active now.' : ''} ${open ? 'Expanded.' : 'Double tap to read.'}`}
        style={({ pressed }) => [styles.cardHead, now && styles.cardHeadNow, pressed && styles.pressed]}
      >
        <View style={[styles.badge, badgeShape === 'square' && styles.badgeSquare, { borderColor: badgeColor ?? accent }]}>
          {typeof badge === 'string' ? (
            <Text style={[styles.badgeText, [...badge].length >= 3 && styles.badgeTextLong]} numberOfLines={1} adjustsFontSizeToFit>
              {badge}
            </Text>
          ) : (
            badge
          )}
        </View>
        <View style={styles.headText}>
          {now ? <Text style={styles.nowTag}>Active now</Text> : null}
          <Text style={styles.cardTitle}>{curlyQuotes(title)}</Text>
          {/* Closed, the summary is whole sentences that fit; never cut mid-word by a line limit. */}
          {subtitle ? <Text style={styles.cardSub}>{curlyQuotes(open ? subtitle : closedSummary(subtitle))}</Text> : null}
        </View>
        <Chevron open={open} style={styles.chevron} />
      </Pressable>
      {open ? <View style={styles.cardBody}>{children}</View> : null}
    </View>
  );
}

/**
 * A closed card's summary: whole sentences that fit. When even the first sentence is too long to fit, the whole
 * first sentence shows rather than one cut off with "…".
 */
export function closedSummary(text: string): string {
  const short = summaryLine(text);
  return short.endsWith('…') ? (sentences(text)[0] ?? text) : short;
}

/** Loading / error wrapper shared by the readings. */
export function ReadingStatus({
  loading, error, hasData, loadingText, onRetry, offline = false, savedAt = null, children,
}: {
  loading: boolean;
  error: string | null;
  hasData: boolean;
  loadingText: string;
  onRetry: () => void;
  /** True when the server could not be reached and a saved copy is showing. */
  offline?: boolean;
  savedAt?: number | null;
  children: ReactNode;
}) {
  if (loading && !hasData) {
    return (
      <LoadingState label={loadingText} />
    );
  }
  if (error && !hasData) {
    return (
      <ErrorState message={error} onRetry={onRetry} />
    );
  }
  return hasData ? (
    <>
      {offline ? <OfflineNote savedAt={savedAt} /> : null}
      {children}
    </>
  ) : null;
}

const styles = StyleSheet.create({
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  // The small icon carries the lens's color. The words stay grey, so color belongs to the glass.
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  contents: { gap: 6 },
  contentsLabel: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.parchmentMuted },
  // Runs to both edges of the screen, so a chip slides off the page instead of being cut at the margin.
  contentsStrip: { marginHorizontal: -space.lg },
  contentsRow: { gap: 8, paddingHorizontal: space.lg },
  contentsChip: { minHeight: TOUCH, paddingHorizontal: 14, justifyContent: 'center', borderRadius: TOUCH / 2, backgroundColor: T.raised },
  contentsChipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  pinned: {
    // From the very top of the phone, so the clock sits on the same colour as the bar.
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: space.md,
    backgroundColor: T.surface,
  },
  pinnedVisual: { minWidth: 40, height: 48, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  pinnedStrip: { flex: 1, alignSelf: 'stretch', justifyContent: 'center' },
  // The first chip starts clear of the fade at this end.
  pinnedRow: { gap: space.sm, paddingLeft: 20, paddingRight: space.lg, alignItems: 'center' },
  pinnedChip: { minHeight: 48, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 24, backgroundColor: T.raised },
  pinnedChipOn: { backgroundColor: colors.picked },
  pinnedChipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  pinnedChipTextOn: { fontFamily: fonts.bodyBold },
  /** The first sentence of an opened card. */
  opening: { fontFamily: fonts.bodyMedium, fontSize: 20, lineHeight: 30, color: colors.parchment, marginBottom: 4 },
  /** The one line of a reading set in the serif: large, where its thin strokes hold up. */
  pull: { fontFamily: fonts.displayItalic, fontVariant: ['lining-nums'], fontSize: 28, lineHeight: 38, color: colors.parchment, marginBottom: 4 },
  pullLong: { fontSize: 24, lineHeight: 33 },
  pullBlock: { paddingVertical: space.sm },
  /** The key sentence of any other long passage. */
  lead: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 27, color: colors.parchment },
  sub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchmentMuted },
  readMore: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  readMoreText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment },
  center: { alignItems: 'center', gap: space.md, paddingVertical: space.xxl },
  error: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.danger, textAlign: 'center' },
  sectionHead: { gap: 6, marginTop: space.lg },
  sectionTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 30, color: colors.parchment },
  footnote: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
  /** A row on the page, not a box: a hairline underneath is all that parts one from the next. */
  card: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: T.edge },
  /** The one active now keeps a soft panel, so it is found at a glance. */
  cardNow: { borderRadius: radius.lg, borderBottomWidth: 0, backgroundColor: T.surface, paddingHorizontal: space.md, overflow: 'hidden' },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingTop: space.xs, paddingBottom: space.md, minHeight: 68 },
  cardHeadNow: { paddingTop: space.md },
  pressed: { opacity: 0.7 },
  badge: {
    minWidth: 48,
    height: 48,
    paddingHorizontal: 4,
    borderRadius: 24,
    borderWidth: 2,
    backgroundColor: T.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSquare: { borderRadius: 10 },
  badgeText: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.parchment },
  /** Three-letter badges (CAR, IND) are set smaller so the circle stays a circle. */
  badgeTextLong: { fontSize: 13, letterSpacing: 0.3 },
  headText: { flex: 1, gap: 2 },
  nowTag: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.gold },
  cardTitle: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 23, color: colors.parchment },
  cardSub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted },
  chevron: { fontSize: 22, color: colors.parchmentMuted, width: 24, marginTop: 2 },
  cardBody: { gap: space.md, paddingBottom: space.lg },
  note: { borderLeftWidth: 2, paddingLeft: space.md },
  block: { gap: 6 },
  blockLabel: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted },
  pair: { flexDirection: 'row', gap: space.md, paddingVertical: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: T.edge },
  pairStacked: { flexDirection: 'column' },
  pairItem: { flex: 1, gap: 4 },
  pairText: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 25, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 27, color: colors.parchment },
  bulletRow: { flexDirection: 'row', gap: 8 },
  bulletDot: { fontFamily: fonts.body, fontSize: 17, lineHeight: 27, color: colors.parchmentMuted },
  bulletText: { flex: 1 },
  facts: { gap: space.md },
  fact: { gap: 2 },
  factName: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 25, color: colors.parchment },
  factDetail: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchmentMuted },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: T.raised,
  },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
});
