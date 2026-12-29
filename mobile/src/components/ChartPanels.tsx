import { useMemo, useRef, useState } from 'react';
import { More } from '@/components/Mark';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { TermPressable, useExplain } from '@/components/Explain';
import { LENS_TEXT, LensIcon, SIGNAL_LABEL, SignalMarker, type LensName, type SignalKind } from '@/components/Lens';
import { COSMIC, aspectId, centerId, channelId, gateId, natalId } from '@/lib/termIds';
import { buildBodygraphScene } from '@/charts/bodygraph';
import { CENTER_SHAPES } from '@/charts/bodygraphLayout';
import { centerFocusInfo, centerFullName, centerLabel, focusHeading, focusSentence } from '@/lib/bodygraphFocus';
import { chartColors } from '@/charts/palette';
import type { BodygraphData, WheelAspect, WheelBody, WheelChart, WheelPoint } from '@/charts/chartTypes';
import { ASPECT_SYMBOLS, BODY_GLYPHS, BODY_NAMES, buildWheelScene, sameContact, sameFocus, type WheelFocus } from '@/charts/wheel';
import { isReduceMotion } from '@/lib/motion';
import { select } from '@/lib/haptics';
import type { SkyPosition } from '@/lib/api';
import { askedContact, nowContacts, nowPlanets, nowRows, zodiacShift } from '@/lib/wheelNow';
import { BodygraphZoom } from '@/components/BodygraphZoom';
import { GlassBodygraph } from '@/components/GlassBodygraph';
import { SceneView } from '@/components/SceneView';
import { Segmented } from '@/components/Segmented';
import { centerGates, type GateSide } from '@/lib/glassBody';
import { ASPECT_VERB, channelSpan, placementLine, showRetro, wholeSignHouse } from '@/lib/copyText';
import { formatLongitude } from '@/lib/api';
import type { ChartAsk } from '@/lib/chartLinks';
import { aspectVerb } from '@/lib/skyText';
import { colors, fonts, radius, space, themes, TOUCH } from '@/theme/tokens';

const T = themes.chart;

// ───────────────────────── shared bits ─────────────────────────

function Section({ title, lens, children }: { title: string; lens: LensName; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <LensIcon lens={lens} size={13} />
        <Text accessibilityRole="header" style={[styles.sectionTitle, { color: LENS_TEXT[lens] }]}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

const ASPECT_SIGNAL: Record<WheelAspect, SignalKind> = {
  trine: 'flow', sextile: 'flow', square: 'friction', opposition: 'friction', conjunction: 'neutral',
};

function KeyItem({ swatch, label }: { swatch: React.ReactNode; label: string }) {
  return (
    <View style={styles.keyItem}>
      {swatch}
      <Text style={styles.keyText}>{label}</Text>
    </View>
  );
}

function Dot({ fill, ring }: { fill: string; ring?: string }) {
  return <View style={[styles.dot, { backgroundColor: fill, borderColor: ring ?? colors.obsidian }]} />;
}

function Dash({ color, dashed }: { color: string; dashed?: boolean }) {
  return <View style={[styles.dash, { borderColor: color, borderStyle: dashed ? 'dotted' : 'solid' }]} />;
}

/** One line of the wheel's key: what the aspects in it mean, then how each one is drawn. */
function LegendRow({ kind, word, items }: { kind: SignalKind; word: string; items: { label: string; color: string; dashed?: boolean }[] }) {
  return (
    <View style={styles.legendRow}>
      <View style={styles.legendWord}>
        <SignalMarker kind={kind} size={14} />
        <Text style={styles.legendWordText}>{word}</Text>
      </View>
      <View style={styles.legendItems}>
        {items.map((it) => (
          <View key={it.label} style={styles.keyItem}>
            <Dash color={it.color} dashed={it.dashed} />
            <Text style={styles.keyText}>{it.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * A quiet pair of choices for how the wheel is drawn. The view switch above it is the gold one;
 * these settle for a gold outline so three gold bars do not stack over the wheel.
 */
function OptionChips<V extends string>({ label, options, value, onChange }: {
  label: string;
  options: ReadonlyArray<{ value: V; label: string }>;
  value: V;
  onChange: (next: V) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.optionGroup}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={o.label}
            onPress={() => { if (!on) { select(); onChange(o.value); } }}
            style={[styles.optionChip, on && styles.optionChipOn]}
          >
            <Text numberOfLines={1} style={[styles.optionText, on && styles.optionTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A point in an aspect chip: a planet glyph, or AC / MC set small so the letters sit at the glyphs' size. */
function PointMark({ p }: { p: string }) {
  if (p === 'ascendant' || p === 'midheaven') return <Text style={styles.angleMark}>{pointGlyph(p)}</Text>;
  return <>{pointGlyph(p)}</>;
}

// ───────────────────────── natal wheel ─────────────────────────

const ZODIAC_OPTIONS = [
  { value: 'tropical', label: 'Tropical' },
  { value: 'sidereal', label: 'Sidereal' },
] as const;

const SKY_OPTIONS = [
  { value: 'birth', label: 'Birth sky' },
  { value: 'now', label: 'Birth + today' },
] as const;

/** `ask` is what a link from another tab wants lit. The panel starts with it, so give the panel a new key for each new ask. */
export function WheelPanel({ tropical, sidereal, sky = null, birthTimeKnown = true, ask = null, onFigureTop }: {
  tropical: WheelChart; sidereal: WheelChart; sky?: SkyPosition[] | null; birthTimeKnown?: boolean;
  ask?: Extract<ChartAsk, { view: 'wheel'; point: WheelPoint }> | null;
  /** Where the drawing starts inside this panel, so a link can bring it into view. */
  onFigureTop?: (y: number) => void;
}) {
  const [zodiac, setZodiac] = useState<'tropical' | 'sidereal'>(ask?.zodiac ?? 'tropical');
  const chart = zodiac === 'tropical' ? tropical : sidereal;
  const [focus, setFocus] = useState<WheelFocus | null>(null);
  const [point, setPoint] = useState<WheelPoint | null>(ask?.point ?? null);
  const [skyMode, setSkyMode] = useState<'birth' | 'now'>(ask?.contact ? 'now' : 'birth');
  const nowOn = sky !== null && skyMode === 'now';
  // Today's planets, shifted into the zodiac being shown.
  const today = useMemo(
    () => (nowOn && sky ? nowPlanets(sky, zodiac === 'sidereal' ? zodiacShift(tropical, sidereal) : 0) : null),
    [nowOn, sky, zodiac, tropical, sidereal],
  );
  const todayRows = useMemo(() => (today ? nowRows(chart, today) : []), [today, chart]);
  const wanted = ask?.contact;
  const todayContacts = useMemo(() => {
    if (!today) return [];
    const list = nowContacts(chart, today);
    const asked = wanted ? askedContact(chart, today, wanted) : null;
    return asked && !list.some((c) => sameContact(asked, c)) ? [asked, ...list] : list;
  }, [today, chart, wanted]);
  const [nowFocus, setNowFocus] = useState<{ transit: WheelBody; natal: WheelPoint } | null>(wanted ?? null);
  const litContact = nowFocus ? todayContacts.find((c) => sameContact(nowFocus, c)) ?? null : null;
  /** While a transit's line is lit, the planet it touches needs no light of its own. */
  const litPoint = litContact ? null : point;
  const scene = useMemo(
    () => buildWheelScene(chart, focus, today, todayContacts, litContact ? nowFocus : null, litPoint),
    [chart, focus, today, todayContacts, litContact, nowFocus, litPoint],
  );
  const pointHere = litPoint === 'ascendant' || litPoint === 'midheaven'
    ? { formatted: formatLongitude(chart[litPoint]), house: wholeSignHouse(chart[litPoint], chart.ascendant) }
    : chart.planets.find((p) => p.body === litPoint);
  const focused = focus ? chart.aspects.find((a) => sameFocus(focus, a)) ?? null : null;
  const { open } = useExplain();
  const [figureWidth, setFigureWidth] = useState(0);
  const scale = figureWidth / scene.w;
  const sun = chart.planets.find((p) => p.body === 'sun');
  const moon = chart.planets.find((p) => p.body === 'moon');
  const label =
    `Natal wheel, ${zodiac} zodiac. ` +
    `Sun in ${sun?.formatted ?? 'unknown'}, Moon in ${moon?.formatted ?? 'unknown'}.` +
    (today ? ` The outer ring shows where the planets are today, with ${todayContacts.length} ${todayContacts.length === 1 ? 'line' : 'lines'} joining them to your chart.` : '');

  return (
    <View style={styles.panel}>
      <View style={styles.optionRow}>
        <OptionChips label="Zodiac" options={ZODIAC_OPTIONS} value={zodiac} onChange={(z) => { setZodiac(z); setFocus(null); setNowFocus(null); setPoint(null); }} />
        {sky ? <OptionChips label="Sky" options={SKY_OPTIONS} value={skyMode} onChange={(m) => { setSkyMode(m); setNowFocus(null); setPoint(null); }} /> : null}
      </View>
      <View style={styles.figure} onLayout={(e) => { setFigureWidth(e.nativeEvent.layout.width); onFigureTop?.(e.nativeEvent.layout.y); }}>
        <SceneView scene={scene} label={label} />
        {scale > 0 ? scene.hotspots?.map((h) => (
          <Pressable
            key={h.key}
            accessibilityElementsHidden
            importantForAccessibility="no"
            onPress={() => open(natalId(h.key.replace(/^now:/, '') as WheelBody))}
            style={[styles.hotspot, { left: h.x * scale - 22, top: h.y * scale - 22 }]}
          />
        )) : null}
      </View>
      {litPoint && pointHere ? (
        <View accessibilityLiveRegion="polite" style={styles.askedRow}>
          <Text style={[styles.focusLine, styles.askedText]}>{pointName(litPoint)} · {pointHere.formatted} · House {pointHere.house}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Show the whole wheel again" onPress={() => setPoint(null)} style={styles.askedClear}>
            <Text style={styles.learnText}>Show all</Text>
          </Pressable>
        </View>
      ) : null}
      {today ? (
      <>
      {todayContacts.length > 0 ? (
        <>
        <Text accessibilityRole="header" style={styles.chipLabel}>Today's contacts with your chart</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
            {todayContacts.map((ct) => {
              const on = sameContact(nowFocus, ct);
              return (
                <Pressable
                  key={`${ct.transit}-${ct.natal}-${ct.aspect}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`Today's ${BODY_NAMES[ct.transit]} ${aspectVerb(ct.aspect)} your ${pointName(ct.natal)}. ${SIGNAL_LABEL[ASPECT_SIGNAL[ct.aspect]]}. ${on ? 'Showing on the wheel. Double tap to clear.' : 'Double tap to show on the wheel.'}`}
                  onPress={() => { setPoint(null); setNowFocus(on ? null : { transit: ct.transit, natal: ct.natal }); }}
                  style={[styles.aspectChip, on && styles.aspectChipOn]}
                >
                  <SignalMarker kind={ASPECT_SIGNAL[ct.aspect]} size={14} />
                  <Text style={styles.aspectChipText}>
                    {BODY_GLYPHS[ct.transit]} {ASPECT_SYMBOLS[ct.aspect]} <PointMark p={ct.natal} />
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View accessibilityLiveRegion="polite">
            <Text style={litContact ? styles.focusLine : styles.note}>
              {litContact
                ? `Today's ${BODY_NAMES[litContact.transit]} ${aspectVerb(litContact.aspect)} your ${pointName(litContact.natal)} · ${SIGNAL_LABEL[ASPECT_SIGNAL[litContact.aspect]]} · ${litContact.orb.toFixed(1)}°${litContact.peak ? ' · peak' : ''}`
                : 'Tap a contact to light its line. Each line joins a planet in today\'s sky to the part of your chart it touches. Closest first.'}
            </Text>
          </View>
        </>
      ) : (
        <Text style={styles.note}>No planet is in a close aspect to your chart today.</Text>
      )}
      </>
      ) : null}
      {chart.aspects.length > 0 ? (
        <>
          {today ? <Text accessibilityRole="header" style={styles.chipLabel}>Birth aspects</Text> : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
            {chart.aspects.map((a, i) => {
              const on = sameFocus(focus, a);
              return (
                <Pressable
                  key={`${a.a}-${a.b}-${i}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${pointName(a.a)} ${ASPECT_VERB[a.aspect]} ${pointName(a.b)}. ${SIGNAL_LABEL[ASPECT_SIGNAL[a.aspect]]}. ${on ? 'Showing on the wheel. Double tap to clear.' : 'Double tap to show on the wheel.'}`}
                  onPress={() => { setPoint(null); setFocus(on ? null : { a: a.a, b: a.b }); }}
                  style={[styles.aspectChip, on && styles.aspectChipOn]}
                >
                  <SignalMarker kind={ASPECT_SIGNAL[a.aspect]} size={14} />
                  <Text style={styles.aspectChipText}>
                    <PointMark p={a.a} /> {ASPECT_SYMBOLS[a.aspect]} <PointMark p={a.b} />
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View accessibilityLiveRegion="polite">
            {focused ? (
              <Text style={styles.focusLine}>
                {pointName(focused.a)} {ASPECT_VERB[focused.aspect]} {pointName(focused.b)} · {SIGNAL_LABEL[ASPECT_SIGNAL[focused.aspect]]} · {focused.orb.toFixed(1)}°{focused.peak ? ' · tight' : ''}
              </Text>
            ) : (
              <Text style={styles.note}>Tap an aspect above to light its line. Tap a planet on the wheel to learn what it means in your chart.</Text>
            )}
          </View>
        </>
      ) : (
        <Text style={styles.note}>Tap any planet on the wheel to learn what it means in your chart.</Text>
      )}

      <View style={styles.legend} accessibilityRole="summary">
        <LegendRow kind="flow" word="Flow" items={[{ label: 'Trine', color: chartColors.flow }, { label: 'Sextile', color: chartColors.flow, dashed: true }]} />
        <LegendRow kind="friction" word="Friction" items={[{ label: 'Square', color: chartColors.friction }, { label: 'Opposition', color: chartColors.friction, dashed: true }]} />
        <LegendRow kind="neutral" word="Neutral" items={[{ label: 'Conjunction', color: chartColors.conjunction }]} />
        {today ? <KeyItem swatch={<Dot fill={chartColors.stoplight} />} label="Crimson dot · today's line meets your chart" /> : null}
      </View>
      <Text style={styles.note}>
        Whole-sign houses, counted from your rising sign. Thicker lines are tight, within 1°.
        {zodiac === 'sidereal' ? ' Aspects stay the same in the sidereal zodiac, because it moves every point by the same amount. Only the signs and houses change.' : ''}
      </Text>

      {today ? (
        <Section title="The sky today" lens="stoplight">
          <Text style={styles.note}>
            The outer ring of crimson symbols is where the planets are right now. The inner wheel is your birth chart. The house is the part of your life each one is moving through today.
          </Text>
          {todayRows.map((p, i) => (
            <TermPressable key={p.body} id={natalId(p.body)} style={[styles.row, i === todayRows.length - 1 && styles.rowLast]} label={`${BODY_NAMES[p.body]} today in ${p.formatted}${showRetro(p.body, p.retrograde) ? ', retrograde' : ''}, in your house ${p.house}`}>
              <Text style={styles.glyph}>{BODY_GLYPHS[p.body]}</Text>
              <PlacementText name={BODY_NAMES[p.body]} placement={placementLine(p.body, p.formatted, p.house, p.retrograde)} />
            </TermPressable>
          ))}
        </Section>
      ) : null}

      <Section title="Planets and points" lens="stoplight">
        {chart.planets.map((p, i) => (
          <TermPressable key={p.body} id={natalId(p.body)} style={[styles.row, !birthTimeKnown && i === chart.planets.length - 1 && styles.rowLast]} label={
            `${BODY_NAMES[p.body]} in ${p.formatted}, house ${p.house}${showRetro(p.body, p.retrograde) ? ', retrograde' : ''}`}>
            <Text style={styles.glyph}>{BODY_GLYPHS[p.body]}</Text>
            <PlacementText name={BODY_NAMES[p.body]} placement={placementLine(p.body, p.formatted, p.house, p.retrograde)} />
          </TermPressable>
        ))}
        {/* The angles depend on the birth time, so they are listed only when it is known. */}
        {birthTimeKnown ? (['ascendant', 'midheaven'] as const).map((point, i) => {
          const lon = point === 'ascendant' ? chart.ascendant : chart.midheaven;
          const name = point === 'ascendant' ? 'Ascendant' : 'Midheaven';
          const house = wholeSignHouse(lon, chart.ascendant);
          const placement = `${formatLongitude(lon)} · House ${house}`;
          return (
            <TermPressable key={point} id={natalId(point)} style={[styles.row, i === 1 && styles.rowLast]} label={`${name} in ${formatLongitude(lon)}, house ${house}`}>
              <Text style={[styles.glyph, styles.angleGlyph]}>{pointGlyph(point)}</Text>
              <PlacementText name={name} placement={placement} />
            </TermPressable>
          );
        }) : null}
      </Section>

      <Section title="Aspects" lens="stoplight">
        {chart.aspects.length === 0 ? (
          <Text style={styles.note}>No major aspects within 3°.</Text>
        ) : (
          chart.aspects.map((a, i) => (
            <TermPressable key={`${a.a}-${a.b}-${i}`} id={aspectId(a.aspect)} style={[styles.row, i === chart.aspects.length - 1 && styles.rowLast]}
              label={`${pointName(a.a)} ${ASPECT_VERB[a.aspect]} ${pointName(a.b)}. ${SIGNAL_LABEL[ASPECT_SIGNAL[a.aspect]]}. ${a.orb.toFixed(1)} degrees${a.peak ? ', tight' : ''}`}>
              <SignalMarker kind={ASPECT_SIGNAL[a.aspect]} size={15} />
              <Text style={styles.aspectText}>
                {pointName(a.a)} {ASPECT_VERB[a.aspect]} {pointName(a.b)}
              </Text>
              <Text style={styles.orbValue} numberOfLines={1}>{a.orb.toFixed(1)}°{a.peak ? ' · tight' : ''}</Text>
            </TermPressable>
          ))
        )}
      </Section>
    </View>
  );
}

/**
 * A planet's sign position and house as one line under its name, so long ones
 * ("North Node", "4°33' Sagittarius · House 2") never break mid-row at larger text sizes.
 */
function PlacementText({ name, placement }: { name: string; placement: string }) {
  return (
    <View style={styles.placement}>
      <Text style={styles.rowName}>{name}</Text>
      <Text style={styles.placementLine}>{placement}</Text>
    </View>
  );
}

function pointGlyph(p: string): string {
  if (p === 'ascendant') return 'AC';
  if (p === 'midheaven') return 'MC';
  return BODY_GLYPHS[p as WheelBody] ?? p;
}

function pointName(p: string): string {
  if (p === 'ascendant') return 'Rising';
  if (p === 'midheaven') return 'Midheaven';
  return BODY_NAMES[p as keyof typeof BODY_NAMES] ?? p;
}

// ───────────────────────── bodygraph ─────────────────────────

const CENTER_NAMES: Record<string, string> = {
  head: 'Head', ajna: 'Ajna', throat: 'Throat', g_center: 'G Center', heart: 'Heart',
  solar_plexus: 'Solar Plexus', sacral: 'Sacral', spleen: 'Spleen', root: 'Root',
};

const EPOCH_LABEL = { personality: 'Personality', design: 'Design', both: 'Personality + Design' } as const;

export type VehicleSide = 'earthly' | 'cosmic';

const VEHICLE_OPTIONS = [
  { value: 'earthly', label: 'Earthly' },
  { value: 'cosmic', label: 'Cosmic' },
] as const;

/** One line under the headline, so it is always clear which of the two bodygraphs is on screen. */
const VEHICLE_NOTE: Record<VehicleSide, string> = {
  earthly: 'Your Earthly Vehicle: standard Human Design, for work and practical life.',
  cosmic: 'Your Cosmic Vehicle: the same birth read from the stars, for creative and spiritual callings.',
};

/** A gate of the chosen Center, large enough to read and tap, with the side it comes from. */
function GateChip({ gate, side, id }: { gate: number; side: GateSide; id: string }) {
  return (
    <TermPressable id={id} style={styles.gateChip} label={`Gate ${gate}, ${EPOCH_LABEL[side]}`}>
      <Dot fill={side === 'design' ? chartColors.design : chartColors.personality} ring={side === 'both' ? chartColors.design : undefined} />
      <Text style={styles.gateChipText}>{gate}</Text>
    </TermPressable>
  );
}

/**
 * The bodygraph in glass, for the Earthly Vehicle or, when there is one, the Cosmic. Tap a Center to read its gates and
 * channels at full size; the full map with every gate is one tap further.
 */
export function BodygraphPanel({ earthly, cosmic = null, side = 'earthly', onSide, center = null, onFigureTop, onPicked }: {
  earthly: BodygraphData;
  cosmic?: BodygraphData | null;
  side?: VehicleSide;
  onSide?: (next: VehicleSide) => void;
  /** The Center a link from another tab wants lit. The panel starts with it, so give it a new key for each new ask. */
  center?: string | null;
  /** Where the drawing starts inside this panel, so a link can bring it into view. */
  onFigureTop?: (y: number) => void;
  /** A Center was just chosen: the page can move up so the words about it are on screen with the picture. */
  onPicked?: (figureTop: number) => void;
}) {
  const figureTop = useRef(0);
  const strip = useRef<ScrollView | null>(null);
  const chipX = useRef<Record<string, number>>({});
  const shown: VehicleSide = cosmic && side === 'cosmic' ? 'cosmic' : 'earthly';
  const hd = shown === 'cosmic' && cosmic ? cosmic : earthly;
  /** Sheets opened from the Cosmic bodygraph give the Cosmic Vehicle's own line. */
  const idFor = (id: string) => (shown === 'cosmic' ? `${COSMIC}${id}` : id);
  const { width } = useWindowDimensions();
  const [focusId, setFocusId] = useState<string | null>(center);
  const info = useMemo(() => (focusId ? centerFocusInfo(hd, focusId) : null), [hd, focusId]);
  const gates = useMemo(() => (focusId ? centerGates(hd, focusId) : []), [hd, focusId]);
  const [mapOpen, setMapOpen] = useState(false);
  const map = useMemo(() => (mapOpen ? buildBodygraphScene(hd) : null), [mapOpen, hd]);
  const { open } = useExplain();
  const pick = (id: string) => {
    select();
    if (id !== focusId) {
      onPicked?.(figureTop.current);
      // Its name comes into view too, with a little of the one before it.
      strip.current?.scrollTo({ x: Math.max(0, (chipX.current[id] ?? 0) - 64), animated: !isReduceMotion() });
    }
    setFocusId(id === focusId ? null : id);
  };
  const vehicle = cosmic ? (shown === 'cosmic' ? 'Cosmic Vehicle' : 'Earthly Vehicle') : 'Human Design';
  const label =
    `${vehicle} bodygraph. ${hd.type}, ${authorityLabel(hd.authority)}, ${hd.profile} Profile. ` +
    `Defined centers: ${hd.definedCenters.map((c) => CENTER_NAMES[c] ?? c).join(', ') || 'none'}.`;

  return (
    <View style={styles.panel}>
      {cosmic && onSide ? (
        <Segmented options={VEHICLE_OPTIONS} value={shown} onChange={(next) => { setFocusId(null); onSide(next); }} />
      ) : null}

      <View style={styles.glass} onLayout={(e) => { figureTop.current = e.nativeEvent.layout.y; onFigureTop?.(e.nativeEvent.layout.y); }}>
        <GlassBodygraph hd={hd} focusId={focusId} onPick={pick} width={width} label={label} />
      </View>

      <ScrollView ref={strip} horizontal showsHorizontalScrollIndicator={false} style={styles.centerStrip} contentContainerStyle={styles.centerChips}>
        {CENTER_SHAPES.map((c) => {
          const isDefined = hd.definedCenters.includes(c.id);
          const on = focusId === c.id;
          return (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${centerLabel(c.id)} center, ${isDefined ? 'defined' : 'open'}. ${on ? 'Showing on the bodygraph. Double tap to clear.' : 'Double tap to show on the bodygraph.'}`}
              onLayout={(e) => { chipX.current[c.id] = e.nativeEvent.layout.x; }}
              onPress={() => pick(c.id)}
              style={[styles.aspectChip, on && styles.aspectChipOn]}
            >
              <View style={[styles.centerMark, isDefined ? styles.centerMarkOn : styles.centerMarkOff]} />
              <Text style={[styles.centerChipText, on && styles.optionTextOn]}>{centerLabel(c.id)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View accessibilityLiveRegion="polite" style={styles.focusCard}>
        {info ? (
          <>
            <Text accessibilityRole="header" style={styles.headType}>{focusHeading(info)}</Text>
            <Text style={styles.paragraph}>{focusSentence(info)}</Text>
            {gates.length ? (
              <>
                <View style={styles.gateChips}>
                  {gates.map((g) => <GateChip key={g.gate} gate={g.gate} side={g.side} id={idFor(gateId(g.gate))} />)}
                </View>
                <View style={styles.legendItems}>
                  <KeyItem label="Personality" swatch={<Dot fill={chartColors.personality} />} />
                  <KeyItem label="Design" swatch={<Dot fill={chartColors.design} />} />
                  {gates.some((g) => g.side === 'both') ? <KeyItem label="Both" swatch={<Dot fill={chartColors.personality} ring={chartColors.design} />} /> : null}
                </View>
              </>
            ) : <Text style={styles.note}>No gate is active here.</Text>}
            {info.channels.map((ch) => (
              <TermPressable key={ch.gates.join('-')} id={idFor(channelId(Math.min(...ch.gates), Math.max(...ch.gates)))} style={[styles.row, styles.rowAbove]}>
                <PlacementText name={ch.name} placement={`${channelSpan(ch.gates)} · to the ${centerLabel(ch.other)}`} />
              </TermPressable>
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`More about the ${centerFullName(info.name)}`}
              onPress={() => open(idFor(centerId(info.id)))}
              style={styles.learnBtn}
            >
              <More style={styles.learnText}>{`More about the ${centerFullName(info.name)}`}</More>
            </Pressable>
          </>
        ) : (
          <>
            <Text accessibilityRole="header" style={styles.headType}>{hd.type}</Text>
            <Text style={styles.headMeta}>{authorityLabel(hd.authority)} · {hd.profile} Profile</Text>
            {cosmic ? <Text style={styles.headNote}>{VEHICLE_NOTE[shown]}</Text> : null}
            <Text style={styles.note}>{centerCountLine(hd.definedCenters.length, hd.undefinedCenters.length)} Tap a Center to read its gates.</Text>
          </>
        )}
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel="See the full map, with every gate" onPress={() => setMapOpen(true)} style={styles.learnBtn}>
        <More style={styles.learnText}>See the full map, with every gate</More>
      </Pressable>
      {map ? (
        <BodygraphZoom
          visible
          onClose={() => setMapOpen(false)}
          scene={map}
          label={label}
          title={cosmic ? `Your ${vehicle}` : 'Your bodygraph'}
          legend={(
            <View style={styles.legend} accessibilityRole="summary">
              <KeyGroup word="Gates" items={[
                { label: 'Personality', swatch: <Dot fill={chartColors.personality} /> },
                { label: 'Design', swatch: <Dot fill={chartColors.design} /> },
                { label: 'Both', swatch: <Dot fill={chartColors.personality} ring={chartColors.design} /> },
                { label: 'Hanging', swatch: <Dash color={chartColors.personality} dashed /> },
              ]} />
              <KeyGroup word="Centers" items={[
                { label: 'Defined', swatch: <View style={[styles.centerMark, styles.centerMarkOn]} /> },
                { label: 'Open', swatch: <View style={[styles.centerMark, styles.centerMarkOff]} /> },
              ]} />
            </View>
          )}
        />
      ) : null}

      <Section title={`Channels (${hd.channels.length})`} lens="vehicle">
        {hd.channels.length === 0 ? (
          <Text style={styles.note}>No complete channels. All gates are hanging.</Text>
        ) : (
          hd.channels.map((ch, i) => (
            <TermPressable key={ch.gates.join('-')} id={idFor(channelId(Math.min(...ch.gates), Math.max(...ch.gates)))} style={[styles.row, i === hd.channels.length - 1 && styles.rowLast]}
              label={`${ch.name}, gates ${channelSpan(ch.gates)}, ${EPOCH_LABEL[ch.activatedBy]}`}>
              <PlacementText name={ch.name} placement={`${channelSpan(ch.gates)} · ${EPOCH_LABEL[ch.activatedBy]}`} />
            </TermPressable>
          ))
        )}
      </Section>

      <Section title="Gates" lens="vehicle">
        <GateTable gates={hd.gates} idFor={idFor} />
        <Text style={styles.note}>18.4 means Gate 18, line 4.</Text>
      </Section>
    </View>
  );
}

const PLANET_LABEL: Record<string, string> = {
  sun: 'Sun', earth: 'Earth', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars',
  jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto',
  northNode: 'North Node', southNode: 'South Node',
};

/** Human Design's own order: the Sun and Earth, then the Nodes, then the Moon and the planets outward. */
const GATE_ORDER = ['sun', 'earth', 'northNode', 'southNode', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

/** One row per planet, its Personality and Design gates side by side, so each planet is named once. */
function GateTable({ gates, idFor }: { gates: BodygraphData['gates']; idFor: (id: string) => string }) {
  const planets = [...GATE_ORDER, ...gates.map((g) => g.planet).filter((p) => !GATE_ORDER.includes(p))]
    .filter((p, i, all) => all.indexOf(p) === i && gates.some((g) => g.planet === p));
  const cell = (planet: string, epoch: 'personality' | 'design') => {
    const g = gates.find((x) => x.planet === planet && x.epoch === epoch);
    if (!g) return <View style={styles.gateCell} />;
    return (
      <TermPressable id={idFor(gateId(g.gate))} style={styles.gateCell}
        label={`${epoch === 'personality' ? 'Personality' : 'Design'} ${PLANET_LABEL[planet] ?? planet}, gate ${g.gate} line ${g.line}`}>
        <Text style={styles.gateNum}>{g.gate}.{g.line}</Text>
      </TermPressable>
    );
  };
  return (
    <View>
      <View style={styles.gateHead}>
        <View style={styles.gatePlanetCol} />
        <View style={styles.gateHeadCell}><Dot fill={chartColors.personality} /><Text numberOfLines={1} adjustsFontSizeToFit style={styles.gateColTitle}>Personality</Text></View>
        <View style={styles.gateHeadCell}><Dot fill={chartColors.design} /><Text numberOfLines={1} adjustsFontSizeToFit style={styles.gateColTitle}>Design</Text></View>
      </View>
      {planets.map((p, i) => (
        <View key={p} style={[styles.gateTableRow, i === planets.length - 1 && styles.rowLast]}>
          <Text style={[styles.gatePlanet, styles.gatePlanetCol]}>{PLANET_LABEL[p] ?? p}</Text>
          {cell(p, 'personality')}
          {cell(p, 'design')}
        </View>
      ))}
    </View>
  );
}

/** A line of the bodygraph key: what the marks are, then each mark. */
/** The word sits over its marks, so both groups start at the same edge however wide they are. */
function KeyGroup({ word, items }: { word: string; items: { label: string; swatch: React.ReactNode }[] }) {
  return (
    <View style={styles.keyGroup}>
      <View style={styles.legendWord}><Text style={styles.legendWordText}>{word}</Text></View>
      <View style={styles.legendItems}>
        {items.map((it) => (
          <View key={it.label} style={styles.keyItem}>
            {it.swatch}
            <Text style={styles.keyText}>{it.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function authorityLabel(authority: string): string {
  return /authority/i.test(authority) ? authority : `${authority} Authority`;
}

function centerCountLine(defined: number, open: number): string {
  return `${defined} of your Centers ${defined === 1 ? 'is' : 'are'} defined and lit. ${open} ${open === 1 ? 'is' : 'are'} open and dark.`;
}

const styles = StyleSheet.create({
  panel: { gap: space.md },
  figure: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.obsidian,
  },
  chipLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment, marginTop: space.sm },
  chipScroll: { gap: 8, paddingVertical: 2 },
  aspectChip: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: T.raised },
  aspectChipOn: { backgroundColor: colors.picked },
  aspectChipText: { fontSize: 17, color: colors.parchment },
  learnBtn: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  askedRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  askedText: { flex: 1 },
  askedClear: { minHeight: TOUCH, justifyContent: 'center' },
  learnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment },
  focusLine: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 22, color: colors.parchment },
  keyRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.md, rowGap: space.sm },
  legend: { gap: space.sm },
  legendRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: space.md, rowGap: 6 },
  keyGroup: { gap: 6 },
  legendWord: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 96 },
  legendWordText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.parchment },
  legendItems: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.md, rowGap: 6 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.md, rowGap: space.sm },
  optionGroup: { flexDirection: 'row', gap: 6 },
  optionChip: { minHeight: TOUCH, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: T.raised },
  optionChipOn: { backgroundColor: colors.picked },
  optionText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchmentMuted },
  optionTextOn: { fontFamily: fonts.bodyBold, color: colors.parchment },
  angleMark: { fontFamily: fonts.bodyMedium, fontSize: 13, letterSpacing: 0.3 },
  angleGlyph: { fontFamily: fonts.bodyMedium, fontSize: 13, letterSpacing: 0.3 },
  keyItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  keyText: { fontFamily: fonts.body, fontSize: 13, color: colors.parchmentMuted },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  dash: { width: 22, height: 0, borderTopWidth: 3, borderRadius: 2 },
  note: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  headType: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, color: colors.parchment },
  headNote: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted, marginTop: space.xs },
  headMeta: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted },
  section: { gap: space.sm, marginTop: space.sm, padding: space.md, borderRadius: radius.lg, backgroundColor: T.surface, overflow: 'hidden' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 26 },
  hotspot: { position: 'absolute', width: 44, height: 44, borderRadius: 22 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: TOUCH,
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: T.rule,
  },
  rowLast: { borderBottomWidth: 0 },
  rowAbove: { borderBottomWidth: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: T.rule },
  /** Edge to edge: it steps out of the page's side padding. */
  glass: { marginHorizontal: -space.lg },
  centerStrip: { marginHorizontal: -space.lg, marginTop: -space.sm },
  centerChips: { gap: 8, paddingHorizontal: space.lg },
  focusCard: { gap: 10, padding: 20, borderRadius: radius.lg, backgroundColor: T.surface },
  gateChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gateChip: { minWidth: 64, minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 12, borderRadius: TOUCH / 2, backgroundColor: 'rgba(245,245,243,0.09)' },
  gateChipText: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 22, color: colors.parchment },
  placement: { flex: 1, gap: 2 },
  placementLine: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted },
  orbValue: { marginLeft: 'auto', paddingLeft: space.sm, flexShrink: 0, fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted, textAlign: 'right' },
  glyph: { width: 26, fontSize: 17, color: colors.parchment, textAlign: 'center' },
  rowName: { flexShrink: 1, fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  rowValue: { marginLeft: 'auto', fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted, textAlign: 'right', flexShrink: 1 },
  aspectText: { flexShrink: 1, fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  paragraph: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  strong: { fontFamily: fonts.bodyBold, color: colors.parchment },
  twoCol: { flexDirection: 'row', gap: space.md },
  gateCol: { flex: 1, gap: 2 },
  gateHead: { flexDirection: 'row', alignItems: 'center', paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: T.edge },
  gateHeadCell: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  gatePlanetCol: { flex: 1.2 },
  gateTableRow: { flexDirection: 'row', alignItems: 'center', minHeight: TOUCH, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: T.rule },
  gateCell: { flex: 1, minHeight: TOUCH, alignItems: 'flex-end', justifyContent: 'center' },
  gateColHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: T.edge },
  gateColTitle: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  gateColSub: { fontFamily: fonts.body, fontSize: 13, color: colors.parchmentMuted },
  gateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: TOUCH, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: T.rule },
  gatePlanet: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted, flexShrink: 1 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  centerChip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: TOUCH, paddingHorizontal: 12, borderRadius: radius.sm },
  centerChipOn: { backgroundColor: 'rgba(229,169,60,0.18)' },
  centerChipOff: { backgroundColor: T.raised },
  centerMark: { width: 11, height: 11, borderRadius: 3, borderWidth: 1.5, borderColor: colors.vehicle },
  centerMarkOn: { backgroundColor: colors.vehicle },
  centerMarkOff: { backgroundColor: 'transparent', borderStyle: 'dashed', borderColor: colors.parchmentMuted },
  centerChipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  gateNum: { fontFamily: fonts.bodyBold, color: colors.parchment },
});
