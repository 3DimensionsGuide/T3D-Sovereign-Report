import { useEffect, type ComponentProps } from 'react';
import { View } from 'react-native';
import {
  Accordion as BaseAccordion, Block, Bullets, Chips, Footnote, NoteCard, ReadingStatus, SectionTitle,
} from '@/components/ReadingBlocks';
import type {
  ChallengeCard, HiddenPassionContent, LifePathContent, NameNumberContent, NumerologyDetail, PinnacleCard,
} from '@/lib/numerologyTypes';
import { RoadPath } from '@/components/readings/RoadPath';
import { RoomLink } from '@/components/RoomLink';
import { NameColumns } from '@/components/readings/NameColumns';
import { useNumerology } from '@/lib/useNumerology';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, space } from '@/theme/tokens';

function shortDate(isoDay: string): string {
  const [y, m, d] = isoDay.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * The Inner drivers intro opens on the name, not the Life Path: the report's passage begins by recalling the
 * Life Path, which reads oddly as the first line of a section about your name.
 */
export function innerDriversNote(text: string): string {
  return text.replace(
    /^Your Life Path comes from your birth date — the mission itself\. Your full birth name, though, encodes three more layers underneath it:/,
    'Your full birth name encodes three layers beneath your Life Path:',
  );
}

/** Accordion in the Road's emerald. */
function Accordion(props: Omit<ComponentProps<typeof BaseAccordion>, 'accent'>) {
  return <BaseAccordion accent={colors.road} {...props} />;
}

// ─── content renderers ──────────────────────────────────────────────────────

function LifePathBody({ c }: { c: LifePathContent }) {
  return (
    <>
      {/* Its first sentence is the large line under the glass at the top, so it is not set large twice. */}
      <Block text={c.plain} />
      <Block pull label="TRY THIS" text={c.tryThis} />
      <Bullets label="YOU MAY RECOGNIZE THIS WHEN…" items={c.recognize} />
      <Block label="WATCH FOR" text={c.watchFor} />
      <Chips label="YOUR GIFTS" items={c.gifts} />
      <Block label="WHEN IT'S OVERDONE" text={c.overreach} />
      <Block label="WHEN IT'S HELD BACK" text={c.underexpression} />
      <Block label="THE SHADOW" text={c.shadow} />
      <Block label="BORROWED EXPECTATIONS" text={c.borrowed} />
      <Block label={`RESET: ${c.reset.title.toUpperCase()}`} text={c.reset.instruction} />
    </>
  );
}

function NameBody({ c }: { c: NameNumberContent }) {
  return (
    <>
      <Block opening label="WHEN IT'S OVEREXPRESSED" text={c.overexpressed} />
      <Block label="WHEN IT'S UNDEREXPRESSED" text={c.underexpressed} />
    </>
  );
}

function PassionBody({ c }: { c: HiddenPassionContent }) {
  return (
    <>
      <Block opening label="THE GIFT" text={c.gift} />
      <Block label="THE SHADOW" text={c.shadow} />
    </>
  );
}

/** "Building and Foundation" → "Building and foundation", matching the app's sentence-case titles. */
export function sentenceCaseTheme(theme: string): string {
  return theme.charAt(0).toUpperCase() + theme.slice(1).toLowerCase();
}

/** "Third Challenge (Main)" → "Third Challenge, your main one": says what "Main" means. */
export function challengeTitle(label: string): string {
  return label.replace(/\s*\(Main\)$/, ', your main one');
}

/** The interplay card sits under a "Right now" heading, so it doesn't open with "Right now," again. */
export function interplayText(text: string): string {
  return text.replace(/^Right now, (\w)/, (_m, c: string) => c.toUpperCase());
}

function datesLine(c: { startAge: number; endAge: number | null; startsOn: string; endsOn: string | null }): string {
  return c.endAge == null || !c.endsOn
    ? `Age ${c.startAge} onward · from ${shortDate(c.startsOn)}`
    : `Ages ${c.startAge}–${c.endAge} · ${shortDate(c.startsOn)} to ${shortDate(c.endsOn)}`;
}

function PinnacleBlock({ p }: { p: PinnacleCard }) {
  return (
    <Accordion
      badge={String(p.number)}
      title={`${p.label}${p.theme ? `: ${sentenceCaseTheme(p.theme)}` : ''}`}
      subtitle={datesLine(p)}
      now={p.current}
      defaultOpen={p.current}
    >
      <Block opening label="THE TERRAIN" text={p.terrain} />
      <Block label="THE CORE MANDATE" text={p.coreMandate} />
      <Block label="HOW THIS PHASE TENDS TO LIVE" text={p.phase} />
    </Accordion>
  );
}

function ChallengeBlock({ c }: { c: ChallengeCard }) {
  return (
    <Accordion
      badge={String(c.number)}
      badgeShape="square"
      // Challenges are lessons of a period, not warnings: grey, the current one gold, as on the life road.
      badgeColor={c.current ? colors.gold : colors.parchmentMuted}
      title={challengeTitle(c.label)}
      subtitle={datesLine(c)}
      now={c.current}
      defaultOpen={c.current}
    >
      <Block opening label="THE TERRAIN" text={c.terrain} />
      <Block label="THE RECURRING TEST" text={c.test} />
      <Block label="THE KEY" text={c.key} />
      <Block label="THE SKILL TO BUILD" text={c.skill} />
      <Block label="A KINDER READ" text={c.reframe} />
    </Accordion>
  );
}

// ─── reading ────────────────────────────────────────────────────────────────

export function NumerologyReading({ onRefreshReady }: { onRefreshReady?: (r: { run: () => Promise<void> } | null) => void }) {
  const chart = useT3DStore((s) => s.chart);
  const { data, error, loading, retry, offline, savedAt, refresh } = useNumerology(chart?.leadId);

  useEffect(() => {
    onRefreshReady?.({ run: refresh });
    return () => onRefreshReady?.(null);
  }, [refresh, onRefreshReady]);

  return (
    <ReadingStatus
      loading={loading}
      error={error}
      hasData={data !== null}
      loadingText="Reading your numbers…"
      onRetry={retry}
      offline={offline}
      savedAt={savedAt}
    >
      {data ? <NumerologyBody data={data} /> : null}
    </ReadingStatus>
  );
}

function NumerologyBody({ data }: { data: NumerologyDetail }) {
  return (
    <View style={{ gap: space.md }}>
        <RoadPath pinnacles={data.pinnacles} challenges={data.challenges} />
        <RoomLink label="See your road, and the letters in your name" to="/chart" params={{ view: 'road' }} />

        <SectionTitle eyebrow="YOUR MISSION" title="Life Path" note="From your birth date. The direction your whole life leans toward." />
        {data.lifePath.content ? (
          <Accordion
            badge={data.lifePath.display}
            title={`${data.lifePath.content.name}`}
            subtitle={data.lifePath.content.direction}
            defaultOpen
          >
            <LifePathBody c={data.lifePath.content} />
          </Accordion>
        ) : null}

        <SectionTitle eyebrow="YOUR STANCE" title="How you show up" note="Also from your birth date: your daily stance and your first impression." />
        {/* One sentence each, said in full in the header: these cards don't open. */}
        <Accordion badge={data.birthday.display} title="Birthday Number" subtitle={data.birthday.description} />
        <Accordion badge={data.attitude.display} title="Attitude Number" subtitle={data.attitude.description} />

        <SectionTitle eyebrow="YOUR NAME" title="Inner drivers" note={innerDriversNote(data.innerDrivers.mechanism)} />
        {data.innerDrivers.destiny.content ? (
          <Accordion badge={String(data.innerDrivers.destiny.number)} title="Destiny (Expression)" subtitle={data.innerDrivers.destiny.content.theme}>
            <NameBody c={data.innerDrivers.destiny.content} />
          </Accordion>
        ) : null}
        {data.innerDrivers.soulUrge.content ? (
          <Accordion badge={String(data.innerDrivers.soulUrge.number)} title="Soul Urge" subtitle={data.innerDrivers.soulUrge.content.theme}>
            <NameBody c={data.innerDrivers.soulUrge.content} />
          </Accordion>
        ) : null}
        {data.innerDrivers.personality.content ? (
          <Accordion badge={String(data.innerDrivers.personality.number)} title="Personality" subtitle={data.innerDrivers.personality.content.theme}>
            <NameBody c={data.innerDrivers.personality.content} />
          </Accordion>
        ) : null}
        <Footnote text={data.nameNote} />

        {data.nameColumns && data.nameColumns.length === 9 ? (
          <>
            <SectionTitle eyebrow="WHERE THE NUMBERS COME FROM" title="Your name in nine columns" chip="Your name" note="Every letter of your full birth name sits under its number, 1 to 9. The tallest column is your Hidden Passion and an empty column is a Karmic Lesson." />
            <NameColumns columns={data.nameColumns} />
          </>
        ) : null}

        <SectionTitle eyebrow="UNDER THE SURFACE" title="Hidden Passion" note={data.hiddenPassion.mechanism} />
        {data.hiddenPassion.content ? (
          <Accordion badge={String(data.hiddenPassion.number)} title="Hidden Passion" srNote={`Number ${data.hiddenPassion.number}.`} subtitle={data.hiddenPassion.content.theme}>
            <PassionBody c={data.hiddenPassion.content} />
          </Accordion>
        ) : null}

        <SectionTitle eyebrow="WHAT TO BUILD" title="Karmic Lessons" note={data.karmicLessons.mechanism} />
        {data.karmicLessons.items.length === 0 ? (
          <NoteCard text="Every number from 1 to 9 appears in your name, so you have no missing-number lessons. Nothing is absent that has to be built from scratch." />
        ) : (
          data.karmicLessons.items.map((k) => (
            <Accordion key={k.number} badge={String(k.number)} title="Karmic Lesson" srNote={`Missing ${k.number}.`} subtitle={k.theme}>
              <Block opening label="THE PRACTICE" text={k.practice} />
            </Accordion>
          ))
        )}

        <SectionTitle eyebrow="YOUR LIFE PHASES" title="Pinnacles" note="Four long chapters of your life. The one marked active is the one you are in." />
        {data.pinnacles.map((p) => <PinnacleBlock key={p.label} p={p} />)}

        <SectionTitle eyebrow="YOUR LIFE PHASES" title="Challenges" note="The recurring lesson that travels with each Pinnacle." />
        {data.challenges.map((c) => <ChallengeBlock key={c.label} c={c} />)}

        <SectionTitle eyebrow="RIGHT NOW" title="Pinnacle and Challenge together" chip="Right now" />
        <NoteCard text={interplayText(data.interplay)} />
    </View>
  );
}
