import { SIGN_GLYPH } from '@/lib/signGlyphs';
import { useEffect, type ComponentProps } from 'react';
import { View } from 'react-native';
import {
  Accordion as BaseAccordion, Block, Bullets, Footnote, NoteCard, ReadingStatus, SectionTitle,
} from '@/components/ReadingBlocks';
import type { BigThreeLens, NatalAspects, NodesReading, StoplightDetail, StoplightPlanet } from '@/lib/stoplightTypes';
import { ElementBalance, StoplightCompare } from '@/components/readings/StoplightCompare';
import { TimeLordBar } from '@/components/readings/TimeLordBar';
import { AspectIcon, feelSignal } from '@/components/AspectIcon';
import { SIGNAL_COLOR } from '@/components/Lens';
import { houseLine } from '@/lib/houseNames';
import { blendLabel, corePattern, degreesOnly, dropWatchFor, planetBadge } from '@/lib/stoplightLabels';
import { RoomLink } from '@/components/RoomLink';
import { isWheelPoint } from '@/lib/chartLinks';
import { PremiumGate } from '@/components/PremiumGate';
import { usePremium } from '@/lib/usePremium';
import { useStoplight } from '@/lib/useStoplight';
import { yearQuote } from '@/lib/skyText';
import { countOf } from '@/lib/copyText';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, space } from '@/theme/tokens';

/** Accordion in the Stoplight's crimson. */
/**
 * The Stoplight's accordions wear the lens colour, which is right for a planet, a node or an
 * element: the section is the Stoplight and the red says so.
 *
 * Aspects are the exception, and they pass their own. Their whole subject is whether two planets
 * flow or grate, and a red ring on every one of them said "stoplight" where the row needed to say
 * "this one is easy" or "this one is work". The lens keeps its colour everywhere else on the
 * screen — the eyebrows, the titles, every other card.
 */
function Accordion(
  { accent, ...rest }: Omit<ComponentProps<typeof BaseAccordion>, 'accent'> & { accent?: string },
) {
  return <BaseAccordion accent={accent ?? colors.stoplight} {...rest} />;
}

const PLANET_GLYPH: Record<string, string> = {
  mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇',
};

/** From an open planet's card to that planet, lit with its lines, on the wheel in My Chart. */
function WheelLink({ point, name, zodiac = 'tropical' }: { point: string; name: string; zodiac?: 'tropical' | 'sidereal' }) {
  if (!isWheelPoint(point)) return null;
  return <RoomLink label={`See ${name} on your wheel`} to="/chart" params={{ view: 'wheel', point, zodiac }} />;
}

function BigThree({ lens, prefix }: { lens: BigThreeLens; prefix: string }) {
  const zodiac = prefix === 'Sidereal' ? 'sidereal' : 'tropical';
  // Without a birth time the Rising is only a guess from noon, so the wheel is not asked to point at it.
  const timeKnown = useT3DStore((s) => s.profile?.birthTimeKnown !== false);
  return (
    <>
      <Accordion
        badge={SIGN_GLYPH[lens.sun.sign] ?? '☉'}
        title={`Sun in ${lens.sun.sign}`}
        subtitle={`${degreesOnly(lens.sun.formatted, lens.sun.sign)} · ${lens.sun.element}, ${lens.sun.modality}`}
        defaultOpen={prefix === 'Tropical'}
      >
        <Block opening label="WHICH WAY YOU LEAN" text={lens.sun.orientation} />
        <Bullets label="YOU MAY RECOGNIZE THIS WHEN…" items={lens.sun.recognize} />
        <Block label="WATCH FOR" text={dropWatchFor(lens.sun.watchFor)} />
        <Block label={`Where it shines: ${houseLine(lens.sun.house)}`} text={lens.sun.arena} />
        <WheelLink point="sun" name="your Sun" zodiac={zodiac} />
      </Accordion>
      <Accordion
        badge={SIGN_GLYPH[lens.moon.sign] ?? '☽'}
        title={`Moon in ${lens.moon.sign}`}
        subtitle={`${degreesOnly(lens.moon.formatted, lens.moon.sign)} · ${lens.moon.element}, ${lens.moon.modality}`}
      >
        <Block opening label="WHAT YOU NEED EMOTIONALLY" text={lens.moon.text} />
        <WheelLink point="moon" name="your Moon" zodiac={zodiac} />
      </Accordion>
      <Accordion
        badge={SIGN_GLYPH[lens.rising.sign] ?? '↑'}
        title={`Rising in ${lens.rising.sign}`}
        subtitle={`${degreesOnly(lens.rising.formatted, lens.rising.sign)} · ${lens.rising.element}, ${lens.rising.modality}`}
      >
        <Block opening label="HOW OTHERS MEET YOU" text={lens.rising.text} />
        {timeKnown ? <WheelLink point="ascendant" name="your Rising" zodiac={zodiac} /> : null}
      </Accordion>
    </>
  );
}

const FEEL_WORD: Record<string, string> = {
  easy: 'Flows easily',
  challenging: 'Creates friction',
  blend: 'Blends together',
};

function NodesSection({ nodes }: { nodes: NodesReading }) {
  return (
    <>
      <SectionTitle eyebrow="YOUR LUNAR NODES" title="Where you grow, where you rest" chip="Lunar nodes" note={nodes.intro} />
      {nodes.note ? <NoteCard text={nodes.note} /> : null}
      <Accordion
        badge="☊"
        title={`North Node in ${nodes.north.sign}`}
        subtitle={[degreesOnly(nodes.north.formatted, nodes.north.sign), houseLine(nodes.north.house)].filter(Boolean).join(' · ')}
      >
        <Block opening label="THE DIRECTION OF GROWTH" text={nodes.growth} />
        {nodes.houseGrowth ? <Block label={`Where it shows up: ${houseLine(nodes.north.house)}`} text={nodes.houseGrowth} /> : null}
        <WheelLink point="northNode" name="your North Node" />
      </Accordion>
      <Accordion
        badge="☋"
        title={`South Node in ${nodes.south.sign}`}
        subtitle={[degreesOnly(nodes.south.formatted, nodes.south.sign), houseLine(nodes.south.house)].filter(Boolean).join(' · ')}
      >
        <Block opening label="WHAT FEELS FAMILIAR" text={nodes.familiar} />
        {nodes.houseFamiliar ? <Block label={`Where it shows up: ${houseLine(nodes.south.house)}`} text={nodes.houseFamiliar} /> : null}
        <Block label="HOLDING THE BALANCE" text={nodes.balance} />
      </Accordion>
      <Footnote text={nodes.closing} />
    </>
  );
}

function AspectsSection({ aspects }: { aspects: NatalAspects }) {
  return (
    <>
      <SectionTitle eyebrow="PLANETS IN CONVERSATION" title="Aspects in your chart" note={aspects.intro} />
      {aspects.note ? <NoteCard text={aspects.note} /> : null}
      {aspects.items.map((a) => (
        <Accordion
          key={a.line}
          accent={SIGNAL_COLOR[feelSignal(a.feel)]}
          badge={<AspectIcon feel={a.feel} />}
          title={a.line}
          subtitle={`${FEEL_WORD[a.feel] ?? a.feel} · ${a.orb.toFixed(1)}° from exact${a.tight ? ' · tight' : ''}`}
        >
          <Block opening label="THE THEME" text={a.theme} />
          <Block label="HOW IT TENDS TO FEEL" text={a.text} />
        </Accordion>
      ))}
      <Footnote text={aspects.closing} />
    </>
  );
}

/** "Ruler of your Aries Rising", or "Rulers of your Scorpio Rising" when two planets share it. */
export function rulerTitle(ruler: string, risingSign: string): string {
  return `${ruler.includes(' and ') ? 'Rulers' : 'Ruler'} of your ${risingSign} Rising`;
}

/** Retrograde is written as the word at the end of the subtitle, never as the ℞ glyph. */
function withRetro(subtitle: string | null | undefined, retrograde: boolean | undefined): string | null {
  if (!retrograde) return subtitle ?? null;
  return subtitle ? `${subtitle} · retrograde` : 'Retrograde';
}

/** How many of the Big Three share the dominant modality, as the badge's "2/3". */
function modalityCount(label: string, lens: StoplightDetail['tropical']): string {
  const m = /^(Cardinal|Fixed|Mutable)/.exec(label)?.[1];
  if (!m) return '◇';
  const n = [lens.sun.modality, lens.moon.modality, lens.rising.modality].filter((x) => x === m).length;
  return n ? `${n}/3` : '◇';
}

function PlanetCard({ p }: { p: StoplightPlanet }) {
  return (
    <Accordion
      badge={PLANET_GLYPH[p.key] ?? '●'}
      title={p.placement}
      subtitle={withRetro(houseLine(p.house) ?? p.houseName, p.retrograde)}
    >
      <Block opening label="WHAT IT IS BUILT TO DO" text={p.theme} />
      <Block label="THE GIFT" text={p.gift} />
      <Block label="WHEN IT IS OUT OF BALANCE" text={p.friction} />
      <WheelLink point={p.key} name={p.name} />
    </Accordion>
  );
}

function StoplightBody({ data }: { data: StoplightDetail }) {
  const personal = data.planets.filter((p) => p.group === 'personal');
  const social = data.planets.filter((p) => p.group === 'social');
  const outer = data.planets.filter((p) => p.group === 'outer');

  const premium = usePremium();
  return (
    <View style={{ gap: space.md }}>
      {data.timeNote ? <NoteCard text={data.timeNote} /> : null}

      <SectionTitle eyebrow="AT A GLANCE" title="Two lenses, side by side" note="Tropical ties the signs to the seasons and is the main lens here. Sidereal ties them to the visible stars." />
      <StoplightCompare tropical={data.tropical} sidereal={data.sidereal} />
      <SectionTitle eyebrow="YOUR BALANCE" title="Elements in your Big Three" chip="Elements" />
      <ElementBalance lens={data.tropical} />

      <SectionTitle eyebrow="YOUR SKY AT BIRTH" title="Tropical Big Three" note={data.lensNote} />
      <BigThree lens={data.tropical} prefix="Tropical" />

      <SectionTitle eyebrow="A SECOND LENS" title="Sidereal Big Three" note={data.siderealNote} />
      <BigThree lens={data.sidereal} prefix="Sidereal" />

      <SectionTitle eyebrow="HOW THEY WORK TOGETHER" title="Your core pattern" />
      <Accordion badge="☉☽" title={corePattern(data.sunMoon.label).title} subtitle={corePattern(data.sunMoon.label).subtitle}>
        <Block opening label="THE FRICTION" text={data.sunMoon.tension} />
        <Block label="THE RESOURCE" text={data.sunMoon.resource} />
        <Block label="A PRACTICE" text={data.sunMoon.practice} />
      </Accordion>
      <Accordion badge="◍" title={blendLabel(data.elements.label)} subtitle="Element blend of your Sun, Moon and Rising">
        <Block opening label="PACING" text={data.elements.pacing} />
        <Block label="HOW YOU HANDLE CHANGE" text={data.elements.change} />
        <Block label="EMOTION" text={data.elements.emotion} />
        <Block label="THE GIFT" text={data.elements.gift} />
        <Block label="THE FRICTION" text={data.elements.friction} />
      </Accordion>
      <Accordion badge={modalityCount(data.modality.label, data.tropical)} title={blendLabel(data.modality.label)} subtitle="Modality blend of your Sun, Moon and Rising">
        <Block opening text={data.modality.description} />
      </Accordion>

      <SectionTitle eyebrow={/\band\b/.test(data.ruler.ruler) ? 'YOUR CHART RULERS' : 'YOUR CHART RULER'} title={data.ruler.ruler} />
      <Accordion badge="♛" title={rulerTitle(data.ruler.ruler, data.tropical.rising.sign)} subtitle={data.ruler.arena}>
        <Block opening text={data.ruler.description} />
      </Accordion>

      <SectionTitle eyebrow="YOUR PLANETS" title="Mercury, Venus, Mars" chip="Personal planets" note={data.mechanisms.personal} />
      {personal.map((p) => <PlanetCard key={p.key} p={p} />)}

      <SectionTitle eyebrow="YOUR PLANETS" title="Jupiter and Saturn" chip="Social planets" note={data.mechanisms.social} />
      {social.map((p) => <PlanetCard key={p.key} p={p} />)}

      <SectionTitle eyebrow="YOUR PLANETS" title="Uranus, Neptune, Pluto" chip="Outer planets" note={data.mechanisms.outer} />
      {outer.map((p) => <PlanetCard key={p.key} p={p} />)}

      {data.nodes ? (
        premium ? <NodesSection nodes={data.nodes} /> : (
          <PremiumGate title="Your Lunar Nodes" detail="Where you grow and where you rest, by sign and house." />
        )
      ) : null}
      {data.aspects && data.aspects.items.length > 0 ? (
        premium ? <AspectsSection aspects={data.aspects} /> : (
          <PremiumGate title="Your natal aspects" detail="How your own planets talk to each other, in plain words." />
        )
      ) : null}

      <SectionTitle
        eyebrow="YOUR TIMING"
        title="Where you are in time"
        note="Two classical timing tools, read as weather and not as predictions."
      />
      <TimeLordBar
        planet={data.timeLord.planet}
        startYear={data.timeLord.startYear}
        endYear={data.timeLord.endYear}
        yearsRemaining={data.timeLord.yearsRemaining}
        next={data.timeLord.next}
      />
      <Accordion
        badge={planetBadge(data.timeLord.planet)}
        title={`Time Lord: ${data.timeLord.planet}`}
        subtitle={`${data.timeLord.startYear} to ${data.timeLord.endYear} · about ${countOf(data.timeLord.yearsRemaining, 'year', 'years')} left`}
      >
        <Block opening label="THE THEME OF THIS PERIOD" text={data.timeLord.tagline} />
        {data.timeLord.paragraphs.map((t, i) => (
          <Block key={t} label={i === 0 ? 'WHAT THIS LOOKS LIKE' : 'HOW IT PLAYS OUT'} text={t} />
        ))}
        <Block label="WATCH FOR" text={dropWatchFor(data.timeLord.watchFor)} />
      </Accordion>
      <Accordion
        badge={planetBadge(data.lordOfYear.lord)}
        title={`Lord of the Year: ${data.lordOfYear.lord}`}
        subtitle={`Age ${data.lordOfYear.age} · ${houseLine(data.lordOfYear.house) ?? data.lordOfYear.houseName}`}
      >
        <Block opening label="YOUR YEAR'S ARENA" text={data.lordOfYear.houseTheme} />
        <Block label="THE SIGN ON THIS HOUSE" text={`${data.lordOfYear.sign}, ruled by ${data.lordOfYear.lord}.`} />
        <Block label="WHAT THIS YEAR ASKS OF YOU" text={data.lordOfYear.lordQuote ? yearQuote(data.lordOfYear.lordQuote) : data.lordOfYear.lordQuote} />
      </Accordion>

      <SectionTitle
        eyebrow="READING IT WELL"
        title="Four common mix-ups"
      />
      <Block pull text="The sky can describe conditions. It cannot make the decision." />
      {data.mixups.map((m) => (
        <Accordion key={m.confusion} badge="!" title={m.confusion}>
          <Block opening label="WHAT IT SOUNDS LIKE" text={m.signal} />
          <Block label="HOW TO RECALIBRATE" text={m.recalibrate} />
        </Accordion>
      ))}

      <Footnote text="This reading describes your sky. Decisions still go through your Strategy and Authority." />
    </View>
  );
}

export function StoplightReading({ onRefreshReady }: { onRefreshReady?: (r: { run: () => Promise<void> } | null) => void }) {
  const profile = useT3DStore((s) => s.profile);
  const chart = useT3DStore((s) => s.chart);
  const { data, error, loading, retry, offline, savedAt, refresh } = useStoplight(
    chart?.leadId,
    profile?.birthTimeKnown !== false,
  );

  useEffect(() => {
    onRefreshReady?.({ run: refresh });
    return () => onRefreshReady?.(null);
  }, [refresh, onRefreshReady]);

  return (
    <ReadingStatus
      loading={loading}
      error={error}
      hasData={data !== null}
      loadingText="Reading your sky…"
      onRetry={retry}
      offline={offline}
      savedAt={savedAt}
    >
      {data ? <StoplightBody data={data} /> : null}
    </ReadingStatus>
  );
}
