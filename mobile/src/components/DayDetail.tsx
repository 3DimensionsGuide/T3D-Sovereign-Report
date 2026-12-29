import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Chevron } from '@/components/Chevron';
import { LensIcon, SignalMarker, type LensName } from '@/components/Lens';
import { LockIcon } from '@/components/LockIcon';
import { Pressable } from '@/components/Pressable';
import { SHAPE, WORD } from '@/components/SignalLamp';
import { TransitLink } from '@/components/TransitLink';
import { select } from '@/lib/haptics';
import { animateLayout } from '@/lib/motion';
import { transitFeel } from '@/lib/daySignals';
import { gateReadingForDay } from '@/lib/gateDay';
import { leadLamp } from '@/lib/signalHero';
import { isEventLocked } from '@/lib/timelineLock';
import type { TimelineEvent, TimelineResult } from '@/lib/timelineTypes';
import type { DailySignal } from '@/lib/triadTypes';
import { personalNumber } from '@/lib/copyText';
import { labelStyle, colors, fonts, radius, space, themes } from '@/theme/tokens';

const T = themes.timeline;

interface Props {
  data: TimelineResult;
  /** 0 is today. */
  index: number;
  /** The day as YYYY-MM-DD. */
  dayKey: string;
  todayKey: string;
  premium: boolean;
  events: TimelineEvent[];
  /** The day's reading, the same one Today shows. Null on an older saved copy. */
  signal: DailySignal | null;
  title: string;
  personalDay: number;
}

const ordinalHouse = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
const shortDay = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const LENSES: readonly { lens: LensName; name: string }[] = [
  { lens: 'vehicle', name: 'Vehicle' }, { lens: 'road', name: 'Road' }, { lens: 'stoplight', name: 'Stoplight' },
];

/** The day's word and what each lens says, exactly as on Today. Why it says so is Premium, like the day itself. */
function DayWord({ signal, premium }: { signal: DailySignal; premium: boolean }) {
  const word = signal.overall.state;
  const lamps = LENSES.flatMap(({ lens, name }) => (signal[lens] ? [{ lens, name, state: signal[lens].state }] : []));
  const reason = premium ? leadLamp(signal).reason : null;
  return (
    <View accessible accessibilityLabel={`${WORD[word]}. ${reason ?? ''} ${lamps.map((l) => `${l.name} ${WORD[l.state]}`).join(', ')}.`} style={styles.dayWord}>
      <View style={styles.wordRow}>
        <SignalMarker kind={SHAPE[word]} size={24} />
        <Text style={styles.word}>{WORD[word]}</Text>
      </View>
      {reason ? <Text style={styles.reason}>{reason}</Text> : null}
      <View style={styles.lenses}>
        {lamps.map((l) => (
          <View key={l.lens} style={styles.lensItem}>
            <LensIcon lens={l.lens} size={12} />
            <Text style={styles.lensText}>{l.name} <Text style={styles.lensWord}>{WORD[l.state]}</Text></Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * The card under the ribbon: the day's word, then its events, each one a row that opens into what it means. The Personal Day
 * is read in its own card beneath, so it is not repeated here. Today's readings are free; transits and future days are Premium, like the lists below.
 */
export function DayDetail({ data, index, dayKey, todayKey, premium, events, signal, title, personalDay }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  useEffect(() => setOpenId(null), [dayKey]);
  const toggle = (id: string) => { select(); animateLayout(); setOpenId((cur) => (cur === id ? null : id)); };
  const gates = gateReadingForDay(data, index)?.gates ?? [];

  return (
    <View style={styles.detail} accessibilityLiveRegion="polite">
      <Text maxFontSizeMultiplier={1.15} style={styles.title}>{title} · Personal Day {personalNumber(personalDay)}</Text>

      {signal ? <DayWord signal={signal} premium={premium} /> : null}

      {events.length === 0 ? (
        <Text maxFontSizeMultiplier={1.15} style={styles.quiet}>No transit is exact on this day.</Text>
      ) : (
        events.map((e) => {
          const feel = transitFeel(e);
          const open = openId === e.id;
          const locked = isEventLocked(e.kind, dayKey, todayKey, premium);
          const gate = e.kind === 'gate' && e.gate ? gates.find((g) => g.gate === e.gate) : undefined;
          return (
            <View key={e.id}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                accessibilityLabel={`${e.title}${feel ? `, ${feel}` : ''}. ${locked ? 'Part of Premium.' : open ? 'Expanded.' : 'Double tap to read what it means.'}`}
                onPress={() => toggle(e.id)}
                style={styles.row}
              >
                <View style={styles.rowHead}>
                  <LensIcon lens={e.kind === 'gate' ? 'vehicle' : 'stoplight'} size={14} />
                  <Text maxFontSizeMultiplier={1.15} style={styles.rowText}>{e.title}{feel ? ` · ${feel}` : ''}</Text>
                  {locked ? <LockIcon size={16} /> : <Chevron open={open} style={styles.chevron} />}
                </View>
              </Pressable>
              {open ? (
                locked ? (
                  <Text style={styles.lockNote}>
                    {index > 0 ? 'Looking ahead past today is part of Premium: the full meaning of every future event.' : 'The explanation of this transit is part of Premium.'} Subscriptions are not open yet.
                  </Text>
                ) : (
                  <View style={styles.body}>
                    <Text style={styles.bodyText}>{e.detail}</Text>
                    {gate ? (
                      <>
                        <Text style={styles.label}>What the Sun brings</Text>
                        <Text style={styles.bodyText}>{gate.reading.theme}</Text>
                        <Text style={styles.label}>Where it tips over</Text>
                        <Text style={styles.bodyText}>{gate.reading.shadow}</Text>
                        <Text style={styles.label}>What to do with it</Text>
                        <Text style={styles.bodyText}>{gate.reading.guidance}</Text>
                        <Text style={styles.label}>How it meets your chart</Text>
                        <Text style={styles.bodyText}>{gate.meets} {gate.advice}</Text>
                      </>
                    ) : null}
                    {e.house ? <Text style={styles.bodyText}>Your {ordinalHouse(e.house)} house is where this lands.</Text> : null}
                    {e.windowStart && e.windowEnd ? (
                      <Text style={styles.bodyText}>
                        Within 3° from {shortDay(e.windowStart)} to {shortDay(e.windowEnd)}
                        {e.peakStart && e.peakEnd ? `; within 1° from ${shortDay(e.peakStart)} to ${shortDay(e.peakEnd)}` : ''}.
                      </Text>
                    ) : null}
                    <TransitLink body={e.body} natal={e.natal} aspect={e.aspect} windowStart={e.windowStart} windowEnd={e.windowEnd} />
                  </View>
                )
              ) : null}
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  detail: { gap: 6, padding: space.md, borderRadius: radius.md, backgroundColor: T.surface },
  title: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment, marginBottom: 2 },
  row: { minHeight: 48, justifyContent: 'center', borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: T.rule },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowText: { flex: 1, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchment },
  chevron: { fontFamily: fonts.bodyBold, fontSize: 22, color: colors.parchmentMuted, width: 24 },
  dayWord: { gap: 8, paddingBottom: 10 },
  wordRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  word: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 28, lineHeight: 36, color: colors.parchment },
  reason: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  lenses: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 6 },
  lensItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lensText: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
  lensWord: { fontFamily: fonts.bodyBold, color: colors.parchment },
  quiet: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  body: { gap: 6, paddingBottom: space.sm },
  bodyText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchmentMuted },
  label: { ...labelStyle, color: colors.parchment, marginTop: 4 },
  lockNote: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: colors.parchment, paddingBottom: space.sm },
});
