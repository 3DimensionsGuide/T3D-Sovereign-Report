import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { TermPressable, useExplain } from '@/components/Explain';
import { LENS_TEXT, LensIcon } from '@/components/Lens';
import { More } from '@/components/Mark';
import { OfflineNote } from '@/components/OfflineNote';
import { Pressable } from '@/components/Pressable';
import { RoomPicture } from '@/components/RoomPicture';
import { Segmented } from '@/components/Segmented';
import { SkeletonCards } from '@/components/Skeleton';
import { ErrorState } from '@/components/StatusViews';
import { select } from '@/lib/haptics';
import {
  agesOf, ahead, band, chapterCount, columnLine, edges, hereOn, hereWords, LANE, LIFE_BOTTOM, LIFE_HEIGHT, LIFE_TOP, milestone, numeral, stretch, type Here,
} from '@/lib/lifeRoad';
import { EASE, isReduceMotion, useReduceMotion } from '@/lib/motion';
import type { ChallengeCard, NameColumn, NumerologyDetail, PinnacleCard } from '@/lib/numerologyTypes';
import { dayAt, ribbon, ROAD_HEIGHT, ROAD_WIDTH, roadHalfWidth } from '@/lib/roadHero';
import { numberId } from '@/lib/termIds';
import { useLocalDate } from '@/lib/useLocalDate';
import { useNumerology } from '@/lib/useNumerology';
import { colors, fonts, radius, space, themes, TOUCH } from '@/theme/tokens';

const T = themes.chart;
const NIGHT_ROAD = require('../../assets/images/road/night-road.webp') as number;

const GREEN = { body: '#35C27B', core: '#D3FFE4', deep: colors.road } as const;
const STRANDS = [{ at: -0.055, w: 0.034 }, { at: 0, w: 0.048 }, { at: 0.055, w: 0.034 }] as const;
const HALO = [{ w: 0.46, o: 0.05 }, { w: 0.34, o: 0.08 }, { w: 0.24, o: 0.11 }, { w: 0.17, o: 0.16 }] as const;

const VIEWS = [
  { value: 'life', label: 'Life road' },
  { value: 'name', label: 'Your name' },
] as const;

/** "Independence and Origination" is set as the app sets its titles. */
const sentence = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/**
 * The Road's own drawing, beside the Wheel and the Bodygraph. The Road comes from two things, so it has two pictures: the
 * life road, from the birth date, and the letters of the full name under their numbers.
 */
export function RoadPanel({ leadId, onFigureTop, onPicked, onRead }: {
  leadId: number | undefined;
  /** Where the drawing starts inside this panel, so a link can bring it into view. */
  onFigureTop?: (y: number) => void;
  /** Something on the drawing was just chosen: the page can move up so the words about it are on screen with it. */
  onPicked?: (figureTop: number) => void;
  onRead: () => void;
}) {
  const { data, error, retry, offline, savedAt } = useNumerology(leadId);
  const [view, setView] = useState<'life' | 'name'>('life');
  const top = useRef(0);
  if (!data) return error ? <ErrorState message={error} onRetry={retry} /> : <SkeletonCards count={2} label="Drawing your road…" />;
  const named = data.nameColumns?.length === 9 ? data.nameColumns : null;
  const place = (y: number) => { top.current = y; onFigureTop?.(y); };
  /** `past` is how much of the picture's top may leave the screen, so the words under it come into view. */
  const picked = (past = 0) => onPicked?.(top.current + past);
  return (
    <View style={styles.panel}>
      {offline ? <OfflineNote savedAt={savedAt} /> : null}
      {named ? <Segmented options={VIEWS} value={view} onChange={setView} /> : null}
      {named && view === 'name'
        ? <NameView data={data} columns={named} onTop={place} onPicked={picked} />
        : <LifeView data={data} onTop={place} onPicked={picked} />}
      <Pressable accessibilityRole="button" accessibilityLabel="Read your Road reading" onPress={onRead} style={styles.learnBtn}>
        <More style={styles.learnText}>Read your Road reading</More>
      </Pressable>
    </View>
  );
}

// ───────────────────────── the life road ─────────────────────────

/** What never changes when a chapter is chosen: the milestones, the road ahead, and the light from birth to today. */
function Traveled({ count, here, width }: { count: number; here: Here | null; width: number }) {
  const id = `lr${useId().replace(/\W/g, '')}`;
  const end = here ? dayAt(here.y) : null;
  const half = end === null ? 0 : roadHalfWidth(end);
  return (
    <Svg width={width} height={(LIFE_HEIGHT * width) / ROAD_WIDTH} viewBox={`0 ${LIFE_TOP} ${ROAD_WIDTH} ${LIFE_HEIGHT}`}>
      <Defs>
        {(['body', 'core'] as const).map((k) => (
          <LinearGradient key={k} id={`${id}${k}`} gradientUnits="userSpaceOnUse" x1="0" y1={LIFE_BOTTOM - 96} x2="0" y2={LIFE_BOTTOM - 6}>
            <Stop offset="0" stopColor={GREEN[k]} stopOpacity={1} />
            <Stop offset="1" stopColor={GREEN[k]} stopOpacity={0} />
          </LinearGradient>
        ))}
        <RadialGradient id={`${id}head`}>
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
          <Stop offset="0.3" stopColor={GREEN.core} stopOpacity={0.9} />
          <Stop offset="0.6" stopColor={GREEN.body} stopOpacity={0.45} />
          <Stop offset="1" stopColor={GREEN.body} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {Array.from({ length: count - 1 }, (_, i) => <Path key={i} d={milestone(i + 1).path} stroke={colors.parchment} strokeOpacity={0.42} strokeWidth={1.2} />)}
      {ahead(here?.y ?? LIFE_BOTTOM).map((d) => <Path key={d} d={d} stroke={colors.parchment} strokeOpacity={0.3} strokeWidth={1.4} strokeLinecap="round" fill="none" />)}
      {end !== null && here ? (
        <G>
          {HALO.map((h) => <Path key={h.w} d={ribbon(LANE, h.w, end)} fill={`url(#${id}body)`} fillOpacity={h.o} />)}
          {STRANDS.map((s) => (
            <G key={s.at}>
              <Path d={ribbon(LANE + s.at, s.w, end)} fill={`url(#${id}body)`} />
              <Path d={ribbon(LANE + s.at, s.w * 0.52, end)} fill={`url(#${id}core)`} fillOpacity={0.85} />
            </G>
          ))}
          <Ellipse cx={here.point.x} cy={here.point.y} rx={half * 0.34} ry={half * 0.17} fill={`url(#${id}head)`} />
        </G>
      ) : null}
    </Svg>
  );
}

/** One chapter's light, drawn ahead of time so choosing it only changes how much of it shows. */
function Lit({ chapter, on, width }: { chapter: number; on: boolean; width: number }) {
  const reduce = useReduceMotion();
  const id = `lit${useId().replace(/\W/g, '')}`;
  const light = useSharedValue(on ? 1 : 0);
  useEffect(() => { light.value = reduce ? (on ? 1 : 0) : withTiming(on ? 1 : 0, { duration: on ? 260 : 200 }); }, [on, reduce, light]);
  const shown = useAnimatedStyle(() => ({ opacity: light.value }));
  const b = band(chapter);
  const scale = width / ROAD_WIDTH;
  return (
    <Animated.View style={[styles.layer, { top: (b.top - 6 - LIFE_TOP) * scale, width, height: (b.height + 12) * scale }, shown]}>
      <Svg width={width} height={(b.height + 12) * scale} viewBox={`0 ${b.top - 6} ${ROAD_WIDTH} ${b.height + 12}`}>
        <Defs>
          <LinearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={b.top} x2="0" y2={b.top + b.height}>
            <Stop offset="0" stopColor={GREEN.deep} stopOpacity={0.62} />
            <Stop offset="1" stopColor={GREEN.deep} stopOpacity={chapter === 0 ? 0 : 0.26} />
          </LinearGradient>
        </Defs>
        <Path d={stretch(chapter)} fill={`url(#${id})`} />
        {edges(chapter).map((d) => (
          <G key={d}>
            <Path d={d} stroke={GREEN.body} strokeOpacity={0.28} strokeWidth={7} strokeLinecap="round" fill="none" />
            <Path d={d} stroke={GREEN.core} strokeOpacity={0.95} strokeWidth={1.8} strokeLinecap="round" fill="none" />
          </G>
        ))}
      </Svg>
    </Animated.View>
  );
}

function LifeView({ data, onTop, onPicked }: { data: NumerologyDetail; onTop: (y: number) => void; onPicked: (past?: number) => void }) {
  const { width } = useWindowDimensions();
  const today = useLocalDate();
  const reduce = useReduceMotion();
  const { open } = useExplain();
  const pins = data.pinnacles;
  const count = chapterCount(pins);
  const here = useMemo(() => hereOn(pins, today), [pins, today]);
  const [chosen, setChosen] = useState(() => here?.chapter ?? 0);
  const strip = useRef<ScrollView | null>(null);
  const chipX = useRef<Record<number, number>>({});
  const scale = width / ROAD_WIDTH;
  const height = LIFE_HEIGHT * scale;

  // The light drives up the road from birth to today, once. A window slides up while the drawing inside it slides down by
  // the same amount, so only transforms move.
  const drive = useSharedValue(reduce ? 1 : 0);
  useEffect(() => { drive.value = reduce ? 1 : withDelay(200, withTiming(1, { duration: 1500, easing: EASE })); }, [reduce, drive]);
  const windowUp = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - drive.value) * height }] }));
  const holdStill = useAnimatedStyle(() => ({ transform: [{ translateY: -(1 - drive.value) * height }] }));
  const arrive = useAnimatedStyle(() => ({ opacity: Math.max(0, drive.value * 4 - 3) }));

  const pick = (i: number) => {
    if (i === chosen) return;
    select();
    // The chapter just chosen always stays in sight.
    onPicked(Math.max(0, Math.min(height * 0.42, (band(i).top - LIFE_TOP) * scale - 90)));
    setChosen(i);
    strip.current?.scrollTo({ x: Math.max(0, (chipX.current[i] ?? 0) - 64), animated: !isReduceMotion() });
  };
  if (count === 0) return null;
  const pin = pins[chosen]!;
  const label = `Your life road, in ${count} chapters. ${pins.slice(0, count).map((p) => `${p.label}, number ${p.number}, ${agesOf(p)}${p.current ? ', where you are now' : ''}`).join('. ')}.`;
  const words = here ? hereWords(here, count) : null;

  return (
    <>
      <View style={[styles.figure, { height }]} onLayout={(e) => onTop(e.nativeEvent.layout.y)}>
        <View accessible accessibilityRole="image" accessibilityLabel={label} style={StyleSheet.absoluteFill}>
          <View style={{ position: 'absolute', left: 0, top: -LIFE_TOP * scale, width, height: ROAD_HEIGHT * scale }}><RoomPicture source={NIGHT_ROAD} /></View>
          {Array.from({ length: count }, (_, i) => <Lit key={i} chapter={i} on={i === chosen} width={width} />)}
          <Animated.View style={[StyleSheet.absoluteFill, styles.window, windowUp]}>
            <Animated.View style={[StyleSheet.absoluteFill, holdStill]}><Traveled count={count} here={here} width={width} /></Animated.View>
          </Animated.View>
          {pins.slice(0, count).map((p, i) => {
            const n = numeral(i);
            const size = n.size * scale;
            return (
              <Text
                key={p.label} allowFontScaling={false}
                style={[styles.numeral, { left: n.x * scale - 70, top: (n.y - LIFE_TOP) * scale - size * 0.68, fontSize: size, lineHeight: size * 1.3 }, i === chosen && styles.numeralOn]}
              >
                {p.number}
              </Text>
            );
          })}
          {Array.from({ length: count - 1 }, (_, i) => {
            const m = milestone(i + 1);
            const x = m.x * scale;
            return (
              <Text key={i} allowFontScaling={false} style={[styles.age, { top: (m.y - LIFE_TOP) * scale - 9 }, m.side === 'right' ? { left: x } : { right: width - x }]}>
                Age {pins[i + 1]!.startAge}
              </Text>
            );
          })}
          {here && words ? (
            <Animated.View style={[styles.here, { top: (words.y - LIFE_TOP) * scale - 19 }, words.align === 'right' ? { right: width - words.x * scale, alignItems: 'flex-end' } : words.align === 'left' ? { left: words.x * scale } : { left: words.x * scale - 60, width: 120, alignItems: 'center' }, arrive]}>
              <Text allowFontScaling={false} style={styles.hereText}>You are here</Text>
              <Text allowFontScaling={false} style={styles.hereAge}>Age {here.age}</Text>
            </Animated.View>
          ) : null}
          <EndFade width={width} height={height} />
          <Text allowFontScaling={false} style={styles.caption}>Each number is a Pinnacle.</Text>
        </View>
        {Array.from({ length: count }, (_, i) => {
          const b = band(i);
          return <Pressable key={i} accessible={false} onPress={() => pick(i)} style={[styles.layer, { top: (b.top - LIFE_TOP) * scale, width, height: b.height * scale }]} />;
        })}
      </View>

      <ScrollView ref={strip} horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.chips}>
        {pins.slice(0, count).map((p, i) => (
          <Pressable
            key={p.label}
            accessibilityRole="button"
            accessibilityState={{ selected: i === chosen }}
            accessibilityLabel={`${p.label}, number ${p.number}. ${agesOf(p)}.${p.current ? ' You are here.' : ''} Shows on the road.`}
            onLayout={(e) => { chipX.current[i] = e.nativeEvent.layout.x; }}
            onPress={() => pick(i)}
            style={[styles.chip, i === chosen && styles.chipOn]}
          >
            <View style={[styles.chipMark, p.current ? styles.chipMarkOn : null]} />
            <Text style={[styles.chipText, i === chosen && styles.chipTextOn]}>{p.endAge == null ? `Age ${p.startAge}+` : `Ages ${p.startAge}–${p.endAge}`}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Chapter pin={pin} challenge={data.challenges[chosen]} onMore={() => open('num:pinnacle')} onChallenge={() => open('num:challenge')} />

      <Section title="From your birth date">
        <NumberRow id="num:lifepath" display={data.lifePath.display} name="Life Path" line={data.lifePath.content?.name ?? null} />
        <NumberRow id="num:birthday" display={data.birthday.display} name="Birthday Number" line={data.birthday.description} />
        <NumberRow id="num:attitude" display={data.attitude.display} name="Attitude Number" line={data.attitude.description} last />
      </Section>
    </>
  );
}

/** The two numbers of a chapter, each named beside its own mark: a round Pinnacle first, then a square Challenge. */
function Chapter({ pin, challenge, onMore, onChallenge }: { pin: PinnacleCard; challenge?: ChallengeCard; onMore: () => void; onChallenge: () => void }) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.focusCard}>
      <View accessible accessibilityRole="header" accessibilityLabel={`Pinnacle number ${pin.number}. ${pin.label}, ${agesOf(pin)}.`} style={styles.named}>
        <View style={[styles.mark, styles.round]}><Text allowFontScaling={false} style={styles.roundText}>{pin.number}</Text></View>
        <View style={styles.grow}>
          <Text style={styles.markName}>Pinnacle number {pin.number}</Text>
          <Text style={styles.meta}>{pin.label} · {agesOf(pin)}</Text>
        </View>
      </View>
      {pin.theme ? <Text style={styles.heading}>{sentence(pin.theme)}</Text> : null}
      {pin.terrain ? <Text style={styles.paragraph}>{pin.terrain}</Text> : null}
      <Pressable accessibilityRole="button" accessibilityLabel="More about Pinnacles" onPress={onMore} style={styles.learnBtn}>
        <More style={styles.learnText}>More about Pinnacles</More>
      </Pressable>
      {challenge ? (
        <View style={styles.lesson}>
          <View accessible accessibilityRole="header" accessibilityLabel={`Challenge number ${challenge.number}. The lesson on this stretch.`} style={styles.named}>
            <View style={[styles.mark, styles.square]}><Text allowFontScaling={false} style={styles.squareText}>{challenge.number}</Text></View>
            <View style={styles.grow}>
              <Text style={styles.markName}>Challenge number {challenge.number}</Text>
              <Text style={styles.meta}>The lesson on this stretch</Text>
            </View>
          </View>
          {challenge.skill ? <Text style={styles.paragraph}>{challenge.skill}</Text> : null}
          <Pressable accessibilityRole="button" accessibilityLabel="More about Challenges" onPress={onChallenge} style={styles.learnBtn}>
            <More style={styles.learnText}>More about Challenges</More>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

// ───────────────────────── the name ─────────────────────────

/** The tallest a stack of letters may be. */
const TILES = 214;

function NameView({ data, columns, onTop, onPicked }: { data: NumerologyDetail; columns: readonly NameColumn[]; onTop: (y: number) => void; onPicked: () => void }) {
  const { width } = useWindowDimensions();
  const { open } = useExplain();
  const passion = data.hiddenPassion.number;
  const [chosen, setChosen] = useState(passion);
  const most = Math.max(1, ...columns.map((c) => c.count));
  const step = (width - 24) / 9;
  const tile = Math.min(step - 5, 40, (TILES - 8) / most - 5);
  const tall = most * (tile + 5) + 8;
  const pick = (n: number) => { if (n !== chosen) { select(); onPicked(); setChosen(n); } };
  const column = columns.find((c) => c.number === chosen) ?? columns[0]!;
  const lesson = data.karmicLessons.items.find((k) => k.number === column.number);
  const drivers = data.innerDrivers;

  return (
    <>
      <View style={[styles.figure, styles.nameFigure]} onLayout={(e) => onTop(e.nativeEvent.layout.y)}>
        {columns.map((c) => {
          const on = c.number === chosen;
          const role = c.number === passion ? ', your Hidden Passion' : c.count === 0 ? ', a Karmic Lesson' : '';
          return (
            <Pressable
              key={c.number}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${c.number}${role}. ${columnLine(c)}`}
              onPress={() => pick(c.number)}
              style={[styles.column, { width: step }]}
            >
              <View style={[styles.stack, { height: tall }]}>
                {c.count === 0
                  ? <View style={[styles.slot, { width: tile, height: tile }, on && styles.slotOn]} />
                  : c.letters.map((l, i) => <Tile key={i} letter={l} size={tile} bright={on || c.number === passion} on={on} />)}
              </View>
              <View style={[styles.floor, (on || c.number === passion) && c.count > 0 ? styles.floorOn : null]} />
              <Text allowFontScaling={false} style={[styles.columnNumber, on && styles.columnNumberOn]}>{c.number}</Text>
            </Pressable>
          );
        })}
      </View>

      <View accessibilityLiveRegion="polite" style={styles.focusCard}>
        <Text style={styles.meta}>{column.number === passion ? 'Your Hidden Passion' : lesson ? 'A Karmic Lesson' : `Number ${column.number}`}</Text>
        <Text accessibilityRole="header" style={styles.heading}>{columnLine(column)}</Text>
        {column.number === passion && data.hiddenPassion.content ? <Text style={styles.paragraph}>{data.hiddenPassion.content.theme}</Text> : null}
        {lesson?.theme ? <Text style={styles.paragraph}>{lesson.theme}</Text> : null}
        {lesson?.practice ? <Text style={styles.rowLine}>{lesson.practice}</Text> : null}
        <Pressable accessibilityRole="button" accessibilityLabel={`More about the ${column.number}`} onPress={() => open(numberId(column.number))} style={styles.learnBtn}>
          <More style={styles.learnText}>{`More about the ${column.number}`}</More>
        </Pressable>
      </View>

      <Section title="From your full name">
        <NumberRow id="num:destiny" display={String(drivers.destiny.number)} name="Destiny" line={drivers.destiny.content?.theme ?? null} />
        <NumberRow id="num:soulurge" display={String(drivers.soulUrge.number)} name="Soul Urge" line={drivers.soulUrge.content?.theme ?? null} />
        <NumberRow id="num:personality" display={String(drivers.personality.number)} name="Personality" line={drivers.personality.content?.theme ?? null} />
        <NumberRow id="num:hiddenpassion" display={String(passion)} name="Hidden Passion" line={data.hiddenPassion.content?.theme ?? null} />
        <NumberRow id="num:karmic" display={data.karmicLessons.items.map((k) => k.number).join(' ') || '0'} name="Karmic Lessons"
          line={data.karmicLessons.items.length ? 'The numbers your name does not carry.' : 'Every number is in your name.'} last />
      </Section>
    </>
  );
}

/** One letter in green glass. */
function Tile({ letter, size, bright, on }: { letter: string; size: number; bright: boolean; on: boolean }) {
  const id = `ti${useId().replace(/\W/g, '')}`;
  return (
    <View style={{ width: size, height: size }}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 40 40">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="46%" r="72%">
            <Stop offset="0" stopColor={bright ? '#7CF0B0' : '#2C8F5C'} stopOpacity={bright ? 1 : 0.85} />
            <Stop offset="0.55" stopColor={bright ? '#2FB673' : '#1C6641'} stopOpacity={bright ? 1 : 0.85} />
            <Stop offset="1" stopColor={bright ? '#0F6A3D' : '#0F3F28'} stopOpacity={1} />
          </RadialGradient>
        </Defs>
        <Rect x="1" y="1" width="38" height="38" rx="10" fill={`url(#${id})`} stroke={on ? GREEN.core : '#9FE8C0'} strokeOpacity={on ? 1 : 0.4} strokeWidth={on ? 2 : 1} />
        <Path d="M9 6.5 H31" stroke="#FFFFFF" strokeOpacity={bright ? 0.7 : 0.32} strokeWidth={1.6} strokeLinecap="round" />
      </Svg>
      <Text allowFontScaling={false} style={[styles.letter, { fontSize: Math.max(13, Math.round(size * 0.44)), lineHeight: size }, bright && styles.letterOn]}>{letter}</Text>
    </View>
  );
}

// ───────────────────────── shared bits ─────────────────────────

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <LensIcon lens="road" size={13} />
        <Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

function NumberRow({ id, display, name, line, last = false }: { id: string; display: string; name: string; line: string | null; last?: boolean }) {
  return (
    <TermPressable id={id} style={[styles.row, last && styles.rowLast]} label={`${name}, ${display}. ${line ?? ''}`}>
      <Text maxFontSizeMultiplier={1.2} numberOfLines={1} adjustsFontSizeToFit style={styles.rowNumber}>{display}</Text>
      <View style={styles.grow}>
        <Text style={styles.rowName}>{name}</Text>
        {line ? <Text style={styles.rowLine}>{line}</Text> : null}
      </View>
    </TermPressable>
  );
}

/** The picture melts into the page at its top and bottom. */
function EndFade({ width, height }: { width: number; height: number }) {
  const id = `ef${useId().replace(/\W/g, '')}`;
  return (
    <Svg style={StyleSheet.absoluteFill} width={width} height={height}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.obsidian} stopOpacity={1} />
          <Stop offset="0.1" stopColor={colors.obsidian} stopOpacity={0} />
          <Stop offset="0.86" stopColor={colors.obsidian} stopOpacity={0} />
          <Stop offset="1" stopColor={colors.obsidian} stopOpacity={1} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width={width} height={height} fill={`url(#${id})`} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space.md },
  /** Edge to edge: it steps out of the page's side padding. */
  figure: { marginHorizontal: -space.lg, overflow: 'hidden' },
  layer: { position: 'absolute', left: 0 },
  window: { overflow: 'hidden' },
  numeral: {
    position: 'absolute', width: 140, textAlign: 'center', fontFamily: fonts.display, fontVariant: ['lining-nums'], color: 'rgba(245,245,243,0.5)',
  },
  numeralOn: { color: colors.parchment },
  age: {
    position: 'absolute', fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18, color: colors.parchment,
    textShadowColor: colors.obsidian, textShadowRadius: 6, textShadowOffset: { width: 0, height: 0 },
  },
  /** Written in the night sky, above the hills. */
  caption: { position: 'absolute', left: space.lg, right: space.lg, top: 6, textAlign: 'center', fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.parchment },
  here: { position: 'absolute' },
  hereText: {
    fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20, color: colors.parchment,
    textShadowColor: colors.obsidian, textShadowRadius: 8, textShadowOffset: { width: 0, height: 0 },
  },
  hereAge: {
    fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 17, color: LENS_TEXT.road,
    textShadowColor: colors.obsidian, textShadowRadius: 8, textShadowOffset: { width: 0, height: 0 },
  },
  strip: { marginHorizontal: -space.lg, marginTop: -space.sm },
  chips: { gap: 8, paddingHorizontal: space.lg },
  chip: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: T.raised },
  chipOn: { backgroundColor: colors.picked },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchmentMuted },
  chipTextOn: { fontFamily: fonts.bodyBold, color: colors.parchment },
  /** Filled for the chapter you are in, an outline for the rest. */
  chipMark: { width: 11, height: 11, borderRadius: 6, borderWidth: 1.5, borderColor: colors.parchmentMuted },
  chipMarkOn: { backgroundColor: LENS_TEXT.road, borderColor: LENS_TEXT.road },
  focusCard: { gap: 10, padding: 20, borderRadius: radius.lg, backgroundColor: T.surface },
  meta: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted },
  heading: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment },
  paragraph: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  lesson: { gap: 10, paddingTop: 18, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: T.rule },
  named: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: TOUCH },
  /** Pinnacles are round and Challenges are square, here as in the reading. */
  mark: { width: 48, height: 48, borderWidth: 1.6, alignItems: 'center', justifyContent: 'center' },
  round: { borderRadius: 24, borderColor: LENS_TEXT.road, backgroundColor: 'rgba(31,138,77,0.45)' },
  roundText: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment },
  square: { borderRadius: 10, borderColor: colors.parchmentMuted },
  squareText: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment },
  markName: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 24, color: colors.parchment },
  grow: { flex: 1, gap: 2 },
  learnBtn: { minHeight: TOUCH, justifyContent: 'center', alignSelf: 'flex-start' },
  learnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment },
  section: { gap: space.sm, padding: space.md, borderRadius: radius.lg, backgroundColor: T.surface, overflow: 'hidden' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 26, color: LENS_TEXT.road },
  row: { flexDirection: 'row', gap: 12, minHeight: TOUCH, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: T.rule },
  rowLast: { borderBottomWidth: 0 },
  rowNumber: { width: 46, fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 26, color: colors.parchment },
  rowName: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.parchment },
  rowLine: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  nameFigure: { flexDirection: 'row', justifyContent: 'center', paddingVertical: space.md },
  column: { alignItems: 'center' },
  stack: { justifyContent: 'flex-end', alignItems: 'center', gap: 5, paddingBottom: 8 },
  slot: { borderRadius: 10, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.parchmentMuted },
  slotOn: { borderColor: colors.parchment, backgroundColor: 'rgba(245,245,243,0.08)' },
  floor: { height: 2, alignSelf: 'stretch', backgroundColor: 'rgba(245,245,243,0.22)' },
  floorOn: { backgroundColor: GREEN.body, height: 2 },
  letter: { textAlign: 'center', fontFamily: fonts.bodyBold, color: colors.parchment },
  letterOn: { color: '#04170D' },
  columnNumber: { marginTop: 8, fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 24, color: colors.parchmentMuted },
  columnNumberOn: { color: colors.parchment },
});
