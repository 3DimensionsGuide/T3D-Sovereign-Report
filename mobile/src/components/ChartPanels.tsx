import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { TermPressable, useExplain } from '@/components/Explain';
import { LENS_TEXT, LensIcon, SIGNAL_LABEL, SignalMarker, type LensName, type SignalKind } from '@/components/Lens';
import { aspectId, centerId, channelId, gateId, natalId } from '@/lib/termIds';
import { buildBodygraphScene } from '@/charts/bodygraph';
import { CENTER_SHAPES } from '@/charts/bodygraphLayout';
import { centerFocusInfo, centerLabel, focusSentence } from '@/lib/bodygraphFocus';
import { chartColors } from '@/charts/palette';
import type { BodygraphData, WheelAspect, WheelBody, WheelChart, WheelPoint } from '@/charts/chartTypes';
import { ASPECT_NAMES, ASPECT_SYMBOLS, BODY_GLYPHS, BODY_NAMES, buildWheelScene, sameContact, sameFocus, type WheelFocus } from '@/charts/wheel';
import { Segmented } from '@/components/Segmented';
import type { SkyPosition } from '@/lib/api';
import { nowContacts, nowPlanets, nowRows, zodiacShift } from '@/lib/wheelNow';
import { SceneView } from '@/components/SceneView';
import { placementLine, showRetro } from '@/lib/copyText';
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

// ───────────────────────── natal wheel ─────────────────────────

const ZODIAC_OPTIONS = [
  { value: 'tropical', label: 'Tropical' },
  { value: 'sidereal', label: 'Sidereal' },
] as const;

const SKY_OPTIONS = [
  { value: 'birth', label: 'Birth sky' },
  { value: 'now', label: 'Birth + Today' },
] as const;

export function WheelPanel({ tropical, sidereal, sky = null }: { tropical: WheelChart; sidereal: WheelChart; sky?: SkyPosition[] | null }) {
  const [zodiac, setZodiac] = useState<'tropical' | 'sidereal'>('tropical');
  const chart = zodiac === 'tropical' ? tropical : sidereal;
  const [focus, setFocus] = useState<WheelFocus | null>(null);
  const [skyMode, setSkyMode] = useState<'birth' | 'now'>('birth');
  const nowOn = sky !== null && skyMode === 'now';
  // Today's planets, shifted into the zodiac being shown.
  const today = useMemo(
    () => (nowOn && sky ? nowPlanets(sky, zodiac === 'sidereal' ? zodiacShift(tropical, sidereal) : 0) : null),
    [nowOn, sky, zodiac, tropical, sidereal],
  );
  const todayRows = useMemo(() => (today ? nowRows(chart, today) : []), [today, chart]);
  const todayContacts = useMemo(() => (today ? nowContacts(chart, today) : []), [today, chart]);
  const [nowFocus, setNowFocus] = useState<{ transit: WheelBody; natal: WheelPoint } | null>(null);
  const scene = useMemo(() => buildWheelScene(chart, focus, today, todayContacts, nowFocus), [chart, focus, today, todayContacts, nowFocus]);
  const litContact = nowFocus ? todayContacts.find((c) => sameContact(nowFocus, c)) ?? null : null;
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
      <Segmented options={ZODIAC_OPTIONS} value={zodiac} onChange={(z) => { setZodiac(z); setFocus(null); setNowFocus(null); }} compact />
      {sky ? <Segmented options={SKY_OPTIONS} value={skyMode} onChange={(m) => { setSkyMode(m); setNowFocus(null); }} compact /> : null}
      <View style={styles.figure} onLayout={(e) => setFigureWidth(e.nativeEvent.layout.width)}>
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
                  accessibilityLabel={`Today's ${BODY_NAMES[ct.transit]} ${ASPECT_NAMES[ct.aspect].toLowerCase()} your ${pointName(ct.natal)}. ${SIGNAL_LABEL[ASPECT_SIGNAL[ct.aspect]]}. ${on ? 'Showing on the wheel. Double tap to clear.' : 'Double tap to show on the wheel.'}`}
                  onPress={() => setNowFocus(on ? null : { transit: ct.transit, natal: ct.natal })}
                  style={[styles.aspectChip, on && styles.aspectChipOn]}
                >
                  <SignalMarker kind={ASPECT_SIGNAL[ct.aspect]} size={14} />
                  <Text style={styles.aspectChipText}>
                    {BODY_GLYPHS[ct.transit]} {ASPECT_SYMBOLS[ct.aspect]} {pointGlyph(ct.natal)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View accessibilityLiveRegion="polite">
            <Text style={litContact ? styles.focusLine : styles.note}>
              {litContact
                ? `Today's ${BODY_NAMES[litContact.transit]} ${ASPECT_NAMES[litContact.aspect].toLowerCase()} your ${pointName(litContact.natal)} · ${SIGNAL_LABEL[ASPECT_SIGNAL[litContact.aspect]]} · ${litContact.orb.toFixed(1)}°${litContact.peak ? ' · exact' : ''}`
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
                  accessibilityLabel={`${pointName(a.a)} ${ASPECT_NAMES[a.aspect]} ${pointName(a.b)}. ${SIGNAL_LABEL[ASPECT_SIGNAL[a.aspect]]}. ${on ? 'Showing on the wheel. Double tap to clear.' : 'Double tap to show on the wheel.'}`}
                  onPress={() => setFocus(on ? null : { a: a.a, b: a.b })}
                  style={[styles.aspectChip, on && styles.aspectChipOn]}
                >
                  <SignalMarker kind={ASPECT_SIGNAL[a.aspect]} size={14} />
                  <Text style={styles.aspectChipText}>
                    {pointGlyph(a.a)} {ASPECT_SYMBOLS[a.aspect]} {pointGlyph(a.b)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View accessibilityLiveRegion="polite">
            {focused ? (
              <Text style={styles.focusLine}>
                {pointName(focused.a)} {ASPECT_NAMES[focused.aspect].toLowerCase()} {pointName(focused.b)} · {SIGNAL_LABEL[ASPECT_SIGNAL[focused.aspect]]} · {focused.orb.toFixed(1)}°{focused.peak ? ' · exact' : ''}
              </Text>
            ) : (
              <Text style={styles.note}>Tap an aspect above to light its line. Tap a planet on the wheel to learn what it means in your chart.</Text>
            )}
          </View>
        </>
      ) : (
        <Text style={styles.note}>Tap any planet on the wheel to learn what it means in your chart.</Text>
      )}

      <View style={styles.keyRow}>
        <KeyItem swatch={<><Dash color={chartColors.flow} /><SignalMarker kind="flow" size={14} /></>} label="Trine · flow" />
        <KeyItem swatch={<><Dash color={chartColors.flow} dashed /><SignalMarker kind="flow" size={14} /></>} label="Sextile · flow" />
        <KeyItem swatch={<><Dash color={chartColors.friction} /><SignalMarker kind="friction" size={14} /></>} label="Square · friction" />
        <KeyItem swatch={<><Dash color={chartColors.friction} dashed /><SignalMarker kind="friction" size={14} /></>} label="Opposition · friction" />
        <KeyItem swatch={<><Dash color={chartColors.conjunction} /><SignalMarker kind="neutral" size={14} /></>} label="Conjunction · neutral" />
        {today ? <KeyItem swatch={<Dot fill={chartColors.stoplight} />} label="Crimson dot · today's line meets your chart" /> : null}
      </View>
      <Text style={styles.note}>
        Whole-sign houses, counted from your rising sign. Thicker lines are within 1° of exact. Aspects are the same in both zodiacs, because the sidereal zodiac moves every point by the same amount. Only the signs and houses change.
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
          <TermPressable key={p.body} id={natalId(p.body)} style={[styles.row, i === chart.planets.length - 1 && styles.rowLast]} label={
            `${BODY_NAMES[p.body]} in ${p.formatted}, house ${p.house}${showRetro(p.body, p.retrograde) ? ', retrograde' : ''}`}>
            <Text style={styles.glyph}>{BODY_GLYPHS[p.body]}</Text>
            <PlacementText name={BODY_NAMES[p.body]} placement={placementLine(p.body, p.formatted, p.house, p.retrograde)} />
          </TermPressable>
        ))}
      </Section>

      <Section title="Aspects" lens="stoplight">
        {chart.aspects.length === 0 ? (
          <Text style={styles.note}>No major aspects within 3°.</Text>
        ) : (
          chart.aspects.map((a, i) => (
            <TermPressable key={`${a.a}-${a.b}-${i}`} id={aspectId(a.aspect)} style={[styles.row, i === chart.aspects.length - 1 && styles.rowLast]}
              label={`${pointName(a.a)} ${ASPECT_NAMES[a.aspect]} ${pointName(a.b)}. ${SIGNAL_LABEL[ASPECT_SIGNAL[a.aspect]]}. ${a.orb.toFixed(1)} degrees${a.peak ? ', exact' : ''}`}>
              <SignalMarker kind={ASPECT_SIGNAL[a.aspect]} size={15} />
              <Text style={styles.aspectText}>
                {pointName(a.a)} · {ASPECT_NAMES[a.aspect]} · {pointName(a.b)}
              </Text>
              <Text style={styles.orbValue} numberOfLines={1}>{a.orb.toFixed(1)}°{a.peak ? ' · exact' : ''}</Text>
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

export function BodygraphPanel({ hd }: { hd: BodygraphData }) {
  const [focusId, setFocusId] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const scene = useMemo(() => buildBodygraphScene(hd, focusId), [hd, focusId]);
  const info = useMemo(() => (focusId ? centerFocusInfo(hd, focusId) : null), [hd, focusId]);
  const { open } = useExplain();
  const [figureWidth, setFigureWidth] = useState(0);
  const scale = figureWidth / scene.w;
  const pick = (id: string) => {
    setTouched(true);
    setFocusId((cur) => (cur === id ? null : id));
  };
  const label =
    `Human Design bodygraph. ${hd.type}, ${hd.authority} authority, profile ${hd.profile}. ` +
    `Defined centers: ${hd.definedCenters.map((c) => CENTER_NAMES[c] ?? c).join(', ') || 'none'}.`;

  const byEpoch = (epoch: 'personality' | 'design') =>
    hd.gates.filter((g) => g.epoch === epoch);

  return (
    <View style={styles.panel}>
      <View style={styles.headline}>
        <Text style={styles.headType}>{hd.type}</Text>
        <Text style={styles.headMeta}>{hd.authority} authority · Profile {hd.profile}</Text>
      </View>

      <View style={styles.figure} onLayout={(e) => setFigureWidth(e.nativeEvent.layout.width)}>
        <SceneView scene={scene} label={label} reveal={!touched} />
        {scale > 0 ? scene.hotspots?.map((h) => (
          <Pressable
            key={h.key}
            accessibilityElementsHidden
            importantForAccessibility="no"
            onPress={() => pick(h.key)}
            style={[styles.hotspot, { left: h.x * scale - 22, top: h.y * scale - 22 }]}
          />
        )) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
        {CENTER_SHAPES.map((c) => {
          const isDefined = hd.definedCenters.includes(c.id);
          const on = focusId === c.id;
          return (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${centerLabel(c.id)} center, ${isDefined ? 'defined' : 'open'}. ${on ? 'Showing on the bodygraph. Double tap to clear.' : 'Double tap to show on the bodygraph.'}`}
              onPress={() => pick(c.id)}
              style={[styles.aspectChip, on && styles.aspectChipOn]}
            >
              <View style={[styles.centerMark, isDefined ? styles.centerMarkOn : styles.centerMarkOff]} />
              <Text style={styles.centerChipText}>{centerLabel(c.id)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View accessibilityLiveRegion="polite" style={{ gap: space.sm }}>
        {info ? (
          <>
            <Text style={styles.focusLine}>{info.name} · {info.defined ? 'Defined' : 'Open'}</Text>
            <Text style={styles.note}>{focusSentence(info)}</Text>
            {info.channels.map((ch) => (
              <TermPressable key={ch.gates.join('-')} id={channelId(Math.min(...ch.gates), Math.max(...ch.gates))} style={styles.row}>
                <Text style={styles.rowName}>{ch.gates[0]}–{ch.gates[1]}  {ch.name}</Text>
                <Text style={styles.rowValue}>to {centerLabel(ch.other)}</Text>
              </TermPressable>
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`What is the ${info.name} center?`}
              onPress={() => open(centerId(info.id))}
              style={styles.learnBtn}
            >
              <Text style={styles.learnText}>{`What is the ${info.name} center?`}</Text>
            </Pressable>
          </>
        ) : (
          <Text style={styles.note}>Tap a center on the bodygraph, or one of the names above, to light it with its channels.</Text>
        )}
      </View>

      <View style={styles.keyRow}>
        <KeyItem swatch={<Dot fill={chartColors.personality} />} label="Personality (conscious)" />
        <KeyItem swatch={<Dot fill={chartColors.design} />} label="Design (unconscious)" />
        <KeyItem swatch={<Dot fill={chartColors.personality} ring={chartColors.design} />} label="Both" />
        <KeyItem swatch={<Dash color={chartColors.personality} dashed />} label="Hanging gate" />
        <KeyItem swatch={<Dot fill={chartColors.vehicle} ring={chartColors.vehicle} />} label="Defined center" />
        <KeyItem swatch={<Dot fill={colors.charcoal} ring={colors.parchment} />} label="Open center" />
      </View>

      <Section title={`Defined centers (${hd.definedCenters.length})`} lens="vehicle">
        <CenterChips ids={hd.definedCenters} defined />
      </Section>
      <Section title={`Open centers (${hd.undefinedCenters.length})`} lens="vehicle">
        <CenterChips ids={hd.undefinedCenters} defined={false} />
      </Section>

      <Section title={`Channels (${hd.channels.length})`} lens="vehicle">
        {hd.channels.length === 0 ? (
          <Text style={styles.note}>No complete channels. All gates are hanging.</Text>
        ) : (
          hd.channels.map((ch) => (
            <TermPressable key={ch.gates.join('-')} id={channelId(Math.min(...ch.gates), Math.max(...ch.gates))} style={styles.row}>
              <Text style={styles.rowName}>{ch.gates[0]}–{ch.gates[1]}  {ch.name}</Text>
              <Text style={styles.rowValue}>{EPOCH_LABEL[ch.activatedBy]}</Text>
            </TermPressable>
          ))
        )}
      </Section>

      <Section title="Gates" lens="vehicle">
        <View style={styles.twoCol}>
          <GateColumn title="Personality" sub="conscious" swatch={<Dot fill={chartColors.personality} />} gates={byEpoch('personality')} />
          <GateColumn title="Design" sub="unconscious" swatch={<Dot fill={chartColors.design} />} gates={byEpoch('design')} />
        </View>
      </Section>
    </View>
  );
}

const PLANET_LABEL: Record<string, string> = {
  sun: 'Sun', earth: 'Earth', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars',
  jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto',
  northNode: 'North Node', southNode: 'South Node',
};

function GateColumn({ title, sub, swatch, gates }: { title: string; sub: string; swatch: React.ReactNode; gates: BodygraphData['gates'] }) {
  return (
    <View style={styles.gateCol}>
      <View style={styles.gateColHead}>
        {swatch}
        <View>
          <Text style={styles.gateColTitle}>{title}</Text>
          <Text style={styles.gateColSub}>{sub}</Text>
        </View>
      </View>
      {gates.map((g, i) => (
        <TermPressable key={`${g.planet}-${i}`} id={gateId(g.gate)} style={styles.gateRow}
          label={`${PLANET_LABEL[g.planet] ?? g.planet}, gate ${g.gate} line ${g.line}`}>
          <Text style={styles.gatePlanet}>{PLANET_LABEL[g.planet] ?? g.planet}</Text>
          <Text style={styles.gateNum}>{g.gate}.{g.line}</Text>
        </TermPressable>
      ))}
    </View>
  );
}

function CenterChips({ ids, defined }: { ids: string[]; defined: boolean }) {
  if (!ids.length) return <Text style={styles.note}>None</Text>;
  return (
    <View style={styles.chipWrap}>
      {ids.map((c) => (
        <TermPressable key={c} id={centerId(c)} style={[styles.centerChip, defined ? styles.centerChipOn : styles.centerChipOff]}
          label={`${CENTER_NAMES[c] ?? c} center, ${defined ? 'defined' : 'open'}`}>
          <View style={[styles.centerMark, defined ? styles.centerMarkOn : styles.centerMarkOff]} />
          <Text style={styles.centerChipText}>{CENTER_NAMES[c] ?? c}</Text>
        </TermPressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: space.md },
  figure: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: T.edge,
    backgroundColor: colors.obsidian,
  },
  chipLabel: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment, marginTop: space.sm },
  chipScroll: { gap: 8, paddingVertical: 2 },
  aspectChip: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: T.line, backgroundColor: T.raised },
  aspectChipOn: { borderColor: colors.gold, backgroundColor: 'rgba(212,175,55,0.15)' },
  aspectChipText: { fontSize: 17, color: colors.parchment },
  learnBtn: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  learnText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.gold },
  focusLine: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 22, color: colors.parchment },
  keyRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: space.md, rowGap: space.sm },
  keyItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  keyText: { fontFamily: fonts.body, fontSize: 13, color: colors.parchmentMuted },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  dash: { width: 22, height: 0, borderTopWidth: 3, borderRadius: 2 },
  note: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  headline: { gap: 2 },
  headType: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, color: colors.parchment },
  headMeta: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted },
  section: { gap: space.sm, marginTop: space.sm, padding: space.md, borderRadius: radius.lg, borderWidth: 1, borderColor: T.rule, backgroundColor: T.surface, overflow: 'hidden' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 26 },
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
  gateColHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: T.edge },
  gateColTitle: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  gateColSub: { fontFamily: fonts.body, fontSize: 13, color: colors.parchmentMuted },
  gateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: TOUCH, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: T.rule },
  gatePlanet: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted, flexShrink: 1 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  centerChip: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: TOUCH, paddingHorizontal: 12, borderRadius: radius.sm, borderWidth: 1 },
  centerChipOn: { backgroundColor: 'rgba(229,169,60,0.18)', borderColor: colors.vehicle },
  centerChipOff: { backgroundColor: T.raised, borderColor: T.line, borderStyle: 'dashed' },
  centerMark: { width: 11, height: 11, borderRadius: 3, borderWidth: 1.5, borderColor: colors.vehicle },
  centerMarkOn: { backgroundColor: colors.vehicle },
  centerMarkOff: { backgroundColor: 'transparent', borderStyle: 'dashed', borderColor: colors.parchmentMuted },
  centerChipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  gateNum: { fontFamily: fonts.bodyBold, color: colors.parchment },
});
