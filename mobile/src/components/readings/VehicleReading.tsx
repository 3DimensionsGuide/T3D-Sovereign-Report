import { useEffect, type ComponentProps } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import {
  Accordion as BaseAccordion, Block, Bullets, Footnote, NoteCard, ReadingStatus, SectionTitle,
} from '@/components/ReadingBlocks';
import type { Bridge, VehicleDetail } from '@/lib/vehicleTypes';
import { CenterIcon } from '@/components/CenterIcon';
import { VehicleSnapshot } from '@/components/readings/VehicleSnapshot';
import { TimeNote } from '@/components/TimeNote';
import { RoomLink } from '@/components/RoomLink';
import { isCenter } from '@/lib/chartLinks';
import { useVehicle } from '@/lib/useVehicle';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, space } from '@/theme/tokens';
import { firstSentence } from '@/lib/copyText';

/** Accordion in the Vehicle's amber. */
/**
 * A drawn arrow for a Variable's badge. The text arrows (◀ ▶) render as glossy blue emoji on iPhone,
 * so this is a plain amber triangle instead. Decorative: the card title says Left or Right.
 */
function VariableArrow({ left }: { left: boolean }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 16 16" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={left ? 'M11.5 2.5 L3.5 8 L11.5 13.5 Z' : 'M4.5 2.5 L12.5 8 L4.5 13.5 Z'} fill={colors.vehicle} strokeLinejoin="round" stroke={colors.vehicle} strokeWidth={1.2} />
    </Svg>
  );
}

function Accordion(props: Omit<ComponentProps<typeof BaseAccordion>, 'accent'>) {
  return <BaseAccordion accent={colors.vehicle} {...props} />;
}

const TYPE_BADGE: Record<string, string> = {
  Generator: 'G',
  'Manifesting Generator': 'MG',
  Projector: 'P',
  Manifestor: 'M',
  Reflector: 'R',
};

const GROUP_LABEL: Record<string, string> = {
  Individual: 'Individual',
  Collective: 'Collective',
  Tribal: 'Tribal',
  Integration: 'Integration',
};

/** "personality sun" → "Personality sun"; names already capitalized stay as they are. */
function capFirstWord(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "The Yes/No Reset" → "The yes/no reset"; "The Wave Wait" → "Reset: the wave wait". Says "reset" once. */
export function resetLabel(title: string): string {
  const lower = title.toLowerCase();
  return /reset$/.test(lower) ? lower.charAt(0).toUpperCase() + lower.slice(1) : `Reset: ${lower}`;
}

function bridgeLine(b: Bridge): string {
  return `${b.groupA.join(' + ')}  ↔  ${b.groupB.join(' + ')}`;
}

function BridgeBlock({ b }: { b: Bridge }) {
  return (
    <>
      <Block
        label={b.classification === 'narrow' ? 'A NARROW GAP' : 'A WIDE GAP'}
        text={
          b.classification === 'narrow'
            ? `${bridgeLine(b)}. One gate of a connecting channel is already yours, so you tend to fixate on that one missing quality and blame yourself for not having it.`
            : `${bridgeLine(b)}. No gate of a connecting channel is yours, so the story tends to point outward: why doesn't someone or something supply this?`
        }
      />
      {b.hangingGates.map((h) => (
        <View key={`${h.gate}-${h.partnerGate}`} style={{ gap: space.sm }}>
          <Block
            label={`Your bridge gate: Gate ${h.gate}, ${h.ichingName}`}
            text={`${h.coreMeaning} It sits in your ${h.center} and pairs with Gate ${h.partnerGate} in the ${h.partnerCenter} to form ${h.channelName}.`}
          />
          <Block label="WHAT OTHERS FEEL AROUND THIS GATE" text={h.experience} />
        </View>
      ))}
    </>
  );
}

/** From an open Center's card to that Center, lit, on the bodygraph in My Chart. */
function CenterLink({ id, name }: { id: string; name: string }) {
  if (!isCenter(id)) return null;
  return <RoomLink label="See it on your bodygraph" spoken={`See your ${name} on your bodygraph`} to="/chart" params={{ view: 'bodygraph', center: id }} />;
}

function VehicleBody({ data, onFocusCenter }: { data: VehicleDetail; onFocusCenter?: (id: string, open: boolean) => void }) {
  const conscious = data.gates.filter((g) => g.epoch === 'personality');
  const unconscious = data.gates.filter((g) => g.epoch === 'design');
  const gateRow = (g: VehicleDetail['gates'][number]) =>
    `${g.planet} · Gate ${g.gate}.${g.line} ${g.ichingName}: ${g.coreMeaning}`;

  return (
    <View style={{ gap: space.md }}>
      <TimeNote scope="vehicle" />
      <VehicleSnapshot />
      {data.type ? (
        <>
          <SectionTitle eyebrow="YOUR MACHINERY" title="Type" note="How your energy is built to work, and what it feels like when you are on or off track." />
          <Accordion badge={TYPE_BADGE[data.type.name] ?? '◆'} title={data.type.name} subtitle={`Strategy: ${data.type.strategy}`} defaultOpen>
            <Block label="IN PLAIN LANGUAGE" text={data.type.plain} />
            <Block label="WHEN YOU ARE ALIGNED" text={`Signature: ${data.type.signature}`} />
            <Block label="WHEN YOU ARE OFF TRACK" text={`Not-self: ${data.type.notSelf}`} />
            <Bullets label="YOU MAY RECOGNIZE THIS WHEN…" items={data.type.recognize} />
            <Block label="WATCH FOR" text={data.type.watchFor} />
            <Block label="TRY THIS" text={data.type.tryThis} />
            <Block label="Your Strategy in practice" text={data.type.strategyPractice} />
            <Bullets label="THE NOT-SELF VOICE" items={data.type.notSelfVoice} />
          </Accordion>
        </>
      ) : null}

      {data.authority ? (
        <>
          <SectionTitle eyebrow="HOW YOU DECIDE" title="Authority" note="The one place your real decisions come from. Everything else, including the Stoplight, is information." />
          {/* The header gives the first sentence; "How it works" goes on from there, so nothing is said twice. */}
          <Accordion badge="◆" title={data.authority.name} subtitle={firstSentence(data.authority.mechanism)[0]}>
            <Block label="HOW IT WORKS" text={firstSentence(data.authority.mechanism)[1] || null} />
            <Block label="THE FALSE URGENCY" text={data.authority.falseUrgency} />
            <Block label="HOW IT GETS OVERRIDDEN" text={data.authority.distortion} />
            <Bullets label="DO" items={data.authority.doList} />
            <Bullets label="DON'T" items={data.authority.doNotList} />
            <Block label={resetLabel(data.authority.reset.title)} text={data.authority.reset.instruction} />
          </Accordion>
        </>
      ) : null}

      {data.profile ? (
        <>
          <SectionTitle
            eyebrow="YOUR ROLE"
            title="Profile"
            note="The two lines that describe how you learn and how you meet the world."
          />
          {/* Two possibilities read inline — "4/1 or 4/2" is a real answer with an honest edge on
              it. More than two would crowd the title, so those go in the block below instead. */}
          <Accordion
            badge={data.profile.value}
            title={`Profile ${data.profile.reads ?? data.profile.value}`}
            subtitle={data.profile.role}
          >
            {data.profile.certain === false ? (
              <Block
                label="WHY THIS ONE IS NOT SETTLED"
                text={
                  `Both halves of a Profile come from the Sun's line, and the Sun crosses into a new line about once a day. ` +
                  `Without a birth time this chart was worked out from noon, so yours could be ` +
                  `${listOptions(data.profile.options ?? [])}. ` +
                  `A birth time settles it — you can add one from My Chart.`
                }
              />
            ) : null}
            <Block label="IN PLAIN LANGUAGE" text={data.profile.plain} />
            <Block label="HOW YOU LEARN FROM OTHERS" text={data.profile.socialPattern} />
            <Block label="YOU AND VISIBILITY" text={data.profile.visibility} />
          </Accordion>
        </>
      ) : null}

      <SectionTitle eyebrow="YOUR WIRING" title="Definition" note="How your defined Centers connect to each other." />
      <Accordion
        badge={String(data.definition.circuitCount)}
        title={`${data.definition.type}${data.definition.type === 'No Definition' ? '' : ' Definition'}`}
        subtitle={data.definition.groups.map((g) => g.join(' + ')).join('\n') || 'Every Center is open'}
      >
        <Block label="WHAT IT MEANS" text={data.definition.meaning} />
        {data.definition.bridges.map((b) => (
          <BridgeBlock key={bridgeLine(b)} b={b} />
        ))}
      </Accordion>

      <SectionTitle eyebrow="YOUR CENTERS" title="Defined: your steady strengths" chip="Defined" note="These are consistent in you. People often lean on you for them." />
      {data.centers.defined.length === 0 ? (
        <NoteCard text="No Center is defined in your design. Everything in you is open and responsive, which is the Reflector configuration." />
      ) : (
        data.centers.defined.map((c) => (
          <Accordion key={c.id} badge={<CenterIcon id={c.id} defined />} title={c.name} srNote="Defined." subtitle={c.title} onOpenChange={(o) => onFocusCenter?.(c.id, o)}>
            <Block text={c.description} />
            <CenterLink id={c.id} name={c.name} />
          </Accordion>
        ))
      )}

      <SectionTitle eyebrow="YOUR CENTERS" title="Open: where you take in the world" chip="Open" note="These are not weaknesses. They amplify what is around you, and over time they become your wisdom." />
      {data.centers.open.length === 0 ? (
        <NoteCard text="All nine Centers are defined in your design, so none of them is open." />
      ) : (
        data.centers.open.map((c) => (
          <Accordion key={c.id} badge={<CenterIcon id={c.id} defined={false} />} title={c.name} srNote="Open." subtitle={c.title} onOpenChange={(o) => onFocusCenter?.(c.id, o)}>
            <Block label="WHAT GETS AMPLIFIED" text={c.sensitivity} />
            <Block label="THE WISDOM IT BUILDS" text={c.wisdom} />
            <Block label="A KINDER READ" text={c.notDefect} />
            <CenterLink id={c.id} name={c.name} />
          </Accordion>
        ))
      )}

      <SectionTitle eyebrow="YOUR CURRENTS" title="Circuitry" note="Which family of channels shapes you most." />
      <Accordion
        badge={data.circuits.dominant === 'None' || data.circuits.dominant === 'Even' ? '◇' : (GROUP_LABEL[data.circuits.dominant] ?? data.circuits.dominant).slice(0, 3).toUpperCase()}
        title={data.circuits.dominant === 'None' ? 'No channels' : data.circuits.dominant === 'Even' ? 'Balanced circuits' : `${data.circuits.dominant} circuitry`}
        subtitle={data.circuits.keynote}
        defaultOpen
      >
        <Block label="WHAT IT MEANS" text={data.circuits.passage} />
      </Accordion>
      {data.circuits.channels.length ? (
        <Accordion badge={String(data.circuits.channels.length)} title="Your channels" subtitle="Each one joins two Centers into a steady, lifelong current.">
          <Bullets
            label="CHANNELS"
            items={data.circuits.channels.map(
              (c) => `${c.name} (${c.gates[0]}–${c.gates[1]}) · ${c.from} to ${c.to}${c.group ? ` · ${c.group}${c.subCircuit && c.subCircuit !== c.group ? `, ${c.subCircuit}` : ''}` : ''}`,
            )}
          />
        </Accordion>
      ) : null}

      <SectionTitle eyebrow="YOUR ACTIVATIONS" title="Gates" note="The individual themes lit up at your birth. Conscious is what you know about yourself; unconscious is what others see in you." />
      {conscious.length ? (
        <Accordion badge={String(conscious.length)} title="Conscious gates (Personality)" subtitle="Calculated from your birth moment.">
          <Bullets label="GATE BY PLANET" items={conscious.map(gateRow)} />
        </Accordion>
      ) : null}
      {unconscious.length ? (
        <Accordion badge={String(unconscious.length)} title="Unconscious gates (Design)" subtitle="Calculated from about 88 days before birth.">
          <Bullets label="GATE BY PLANET" items={unconscious.map(gateRow)} />
        </Accordion>
      ) : null}

      <SectionTitle eyebrow="YOUR PURPOSE" title="Incarnation Cross" note={data.cross.name || undefined} />
      <Accordion badge={data.cross.family.split(' ').map((w) => w[0]).join('')} title={`${data.cross.family} cross`} subtitle={data.cross.keynote}>
        <Block label="WHAT THIS GEOMETRY MEANS" text={data.cross.passage} />
        {data.cross.gates.map((g) => (
          <Block
            key={g.role}
            label={`${capFirstWord(g.role)}: Gate ${g.gate}`}
            text={`${g.ichingName ? `${g.ichingName}. ` : ''}${g.coreMeaning} ${g.blurb}`}
          />
        ))}
      </Accordion>

      {data.godhead ? (
        <>
          <SectionTitle eyebrow="YOUR ARCHETYPE" title="Godhead" note={data.godhead.mechanism} />
          <Accordion badge={data.godhead.name.slice(0, 2).toUpperCase()} title={data.godhead.name} subtitle={data.godhead.archetype}>
            <Block label={`Quarter of ${data.godhead.quarter}`} text={data.godhead.quarterTheme} />
            <Block label="THE KEYNOTE" text={data.godhead.keynote} />
            <Block label="THE LIGHT" text={data.godhead.light} />
            <Block label="THE SHADOW" text={data.godhead.shadow} />
          </Accordion>
        </>
      ) : null}

      {data.variables ? (
        <>
          <SectionTitle eyebrow="YOUR BODY'S SETTINGS" title="Variables" note={data.variables.mechanism} />
          {data.variables.items.map((v) => (
            <Accordion key={v.key} badge={<VariableArrow left={v.arrow === 'Left'} />} title={`${v.title}: ${v.arrow}, ${v.name}`} subtitle={v.meaning}>
              <Block label="WHAT IT MEANS FOR YOU" text={v.meaning} />
            </Accordion>
          ))}
        </>
      ) : null}

      <Footnote text="This reading explains your design. Decisions still go through your Strategy and Authority." />
    </View>
  );
}

/** "4/1, 4/2 or 3/2" — a list that reads as a sentence rather than as data. */
function listOptions(options: string[]): string {
  if (options.length === 0) return 'another';
  if (options.length === 1) return options[0]!;
  return `${options.slice(0, -1).join(', ')} or ${options[options.length - 1]}`;
}

export function VehicleReading({ onRefreshReady, onFocusCenter }: { onRefreshReady?: (r: { run: () => Promise<void> } | null) => void; onFocusCenter?: (id: string, open: boolean) => void }) {
  const chart = useT3DStore((s) => s.chart);
  const birthTimeKnown = useT3DStore((s) => s.profile?.birthTimeKnown) !== false;
  const { data, error, loading, retry, offline, savedAt, refresh } = useVehicle(chart?.leadId, birthTimeKnown);

  useEffect(() => {
    onRefreshReady?.({ run: refresh });
    return () => onRefreshReady?.(null);
  }, [refresh, onRefreshReady]);

  return (
    <ReadingStatus
      loading={loading}
      error={error}
      hasData={data !== null}
      loadingText="Reading your design…"
      onRetry={retry}
      offline={offline}
      savedAt={savedAt}
    >
      {data ? <VehicleBody data={data} onFocusCenter={onFocusCenter} /> : null}
    </ReadingStatus>
  );
}
