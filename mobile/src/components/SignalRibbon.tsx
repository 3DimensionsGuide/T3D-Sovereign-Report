import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { SignalMarker } from '@/components/Lens';
import { DayDetail } from '@/components/DayDetail';
import { SHAPE, WORD } from '@/components/SignalLamp';
import type { TimelineEvent, TimelineResult } from '@/lib/timelineTypes';
import { colors, fonts, radius, space, tabular, themes } from '@/theme/tokens';
import { personalNumber, ribbonSummary } from '@/lib/copyText';
import { countWords, signalOn } from '@/lib/daySignals';
import { useLiveSignal } from '@/lib/useLiveSignal';

const T = themes.timeline;

const CELL_W = 48;

function parseDay(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

function localKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface Props {
  data: TimelineResult;
  /** Told which day (0 is today) the person has tapped, so the rest of the screen can follow it. */
  onSelectDay?: (index: number) => void;
  /** Premium unlocks the meaning of future days and transits. */
  premium?: boolean;
}

/**
 * A scrolling ribbon of the next 60 days. Each day shows its date, its Personal Day number and the word Today gives that
 * day, as a shape, with the word itself in the card below. Tap a day to read it.
 */
export function SignalRibbon({ data, onSelectDay, premium = false }: Props) {
  const live = useLiveSignal();
  const days = useMemo(() => {
    const byDay = new Map<string, TimelineEvent[]>();
    for (const e of data.events) {
      const k = localKey(new Date(e.at));
      byDay.set(k, [...(byDay.get(k) ?? []), e]);
    }
    const today = data.personal[0]?.date ?? '';
    return data.personal.map((p) => ({ key: p.date, personalDay: p.day, events: byDay.get(p.date) ?? [], signal: signalOn(data, p.date, today, live) }));
  }, [data, live]);

  const [selected, setSelected] = useState(0);
  const current = days[selected];
  if (!current) return null;
  const date = parseDay(current.key);
  const counts = countWords(days.map((d) => d.signal));
  const read = days.some((d) => d.signal);

  return (
    <View style={styles.wrap}>
      <Text maxFontSizeMultiplier={1.15} accessibilityRole="header" style={styles.title}>Day by day</Text>
      <Text maxFontSizeMultiplier={1.15} style={styles.sub}>
        {read ? `${ribbonSummary(counts.go, counts.pause, counts.slow)} Each day shows its three lenses together, read at midday. ` : ''}The number under {read ? 'it' : 'each day'} is your Personal Day. Tap a day to read it.
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.ribbon}>
        {days.map((d, i) => {
          const word = d.signal?.overall.state ?? null;
          const dt = parseDay(d.key);
          const isSel = i === selected;
          return (
            <Pressable
              key={d.key}
              accessibilityRole="button"
              accessibilityState={{ selected: isSel }}
              accessibilityLabel={`${dt.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}${i === 0 ? ', today' : ''}. ${word ? `${WORD[word]}. ` : ''}Personal Day ${personalNumber(d.personalDay)}.`}
              onPress={() => { setSelected(i); onSelectDay?.(i); }}
              style={[styles.cell, isSel && styles.cellOn]}
            >
              <Text maxFontSizeMultiplier={1.15} style={[styles.weekday, i === 0 && styles.weekdayToday]}>{dt.toLocaleDateString(undefined, { weekday: 'narrow' })}</Text>
              <Text maxFontSizeMultiplier={1.15} style={styles.dayNum}>{dt.getDate()}</Text>
              <View style={styles.markerSlot}>
                {word ? <SignalMarker kind={SHAPE[word]} size={16} /> : <View style={styles.quiet} />}
              </View>
              <Text maxFontSizeMultiplier={1.15} style={styles.pd}>{personalNumber(d.personalDay)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Today's events are listed under "This week" just below, so the panel is for a day picked ahead. */}
      {selected === 0 ? null : (
      <DayDetail
        data={data}
        index={selected}
        dayKey={current.key}
        todayKey={days[0]?.key ?? current.key}
        premium={premium}
        events={current.events}
        signal={current.signal}
        title={date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
        personalDay={current.personalDay}
      />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  // Runs to both edges of the phone, so a day slides off the page instead of being cut at the margin.
  strip: { marginHorizontal: -space.lg },
  title: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 27, color: colors.parchment },
  sub: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  ribbon: { paddingHorizontal: space.lg, gap: 6, paddingVertical: space.sm },
  cell: {
    width: CELL_W, minHeight: 88, alignItems: 'center', justifyContent: 'center', gap: 3,
    borderRadius: radius.md, backgroundColor: T.surface,
  },
  cellOn: { borderColor: colors.parchment, backgroundColor: T.wash },
  weekday: { fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.parchmentMuted },
  /** "Today" did not fit a 48-point cell, so today keeps its weekday letter and takes the gold instead. */
  weekdayToday: { fontFamily: fonts.bodyBold, color: colors.parchment },
  dayNum: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.parchment, ...tabular },
  markerSlot: { height: 18, alignItems: 'center', justifyContent: 'center' },
  quiet: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.hairline },
  pd: { fontFamily: fonts.body, fontSize: 12, color: colors.parchmentMuted, ...tabular },
});
