import { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { LENS_COLOR, SIGNAL_COLOR, TIMING_LABEL, SignalMarker, type SignalKind } from '@/components/Lens';
import { cycleBar, monthTicks, progressWords, seasonBar } from '@/lib/timelineSpine';
import { colors, fonts, radius, themes } from '@/theme/tokens';

const T = themes.timeline;

const pct = (n: number) => `${n * 100}%` as `${number}%`;

/** The axis for the spine: today at the left, month starts along it, the last day at the right. */
export function SpineAxis({ from, to, fromLabel, toLabel }: { from: string; to: string; fromLabel: string; toLabel: string }) {
  // A month label too close to "Today" or the last-day label would print on top of it, so only the
  // label is left out; the tick mark stays so the month still shows on the line.
  const ticks = monthTicks(from, to);
  const labelled = (x: number) => x >= 0.2 && x < 0.76;
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.axis}>
      <View style={styles.axisLine} />
      <View style={[styles.today, { left: 0 }]} />
      {ticks.map((t) => (
        <View key={t.label + t.x} style={[styles.tick, { left: pct(t.x) }]}>
          {labelled(t.x) ? <Text maxFontSizeMultiplier={1.3} style={styles.tickLabel}>{t.label}</Text> : null}
        </View>
      ))}
      <Text maxFontSizeMultiplier={1.3} style={[styles.endLabel, { left: 0 }]}>{fromLabel}</Text>
      <Text maxFontSizeMultiplier={1.3} style={[styles.endLabel, { right: 0 }]}>{toLabel}</Text>
    </View>
  );
}

/**
 * The end of a bar that runs past the axis fades out into the track, so "it began earlier" or "it carries on"
 * is drawn rather than spelled in a legend of arrows.
 */
function CutFade({ side }: { side: 'left' | 'right' }) {
  const id = `cut${side}${useId().replace(/\W/g, '')}`;
  return (
    <View pointerEvents="none" style={[styles.cutFade, side === 'left' ? { left: 0 } : { right: 0 }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1={side === 'left' ? '0' : '1'} y1="0" x2={side === 'left' ? '1' : '0'} y2="0">
            <Stop offset="0" stopColor={colors.obsidian} stopOpacity={0.95} />
            <Stop offset="1" stopColor={colors.obsidian} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

export interface SpineSeason {
  key: string;
  title: string;
  nature: SignalKind;
  windowStart: string;
  windowEnd: string;
  exactAt: string[];
  lord: boolean;
  meta: string;
}

/** One season: its title, then a bar placed on the axis, then when it is in effect. */
export function SpineRow({ s, from, to }: { s: SpineSeason; from: string; to: string }) {
  const bar = seasonBar({ ...s, nature: s.nature === 'friction' ? 'friction' : s.nature === 'flow' ? 'flow' : 'neutral' }, from, to);
  const color = SIGNAL_COLOR[s.nature];
  return (
    <View accessible accessibilityLabel={`${s.title}. ${TIMING_LABEL[s.nature]}. ${s.meta}`} style={styles.row}>
      {/* The bar's colour and the word under it say Go or Pause, so the row head carries no square icon
          that could read as a collapse button. The Lord of the Year star is gold, like every mark of it. */}
      <View style={styles.rowHead}>
        <Text maxFontSizeMultiplier={1.3} style={styles.rowTitle}>{s.title}</Text>
        {s.lord ? <Text maxFontSizeMultiplier={1.3} style={styles.star} accessibilityLabel="Lord of the Year">★</Text> : null}
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.bar,
            { left: pct(bar.x), width: pct(bar.width), backgroundColor: color },
            bar.cutLeft && styles.cutLeft,
            bar.cutRight && styles.cutRight,
          ]}
        />
        {bar.cutLeft ? <CutFade side="left" /> : null}
        {bar.cutRight ? <CutFade side="right" /> : null}
        {bar.exact.map((f, i) => (
          <View key={i} style={[styles.exact, { left: pct(f) }]} />
        ))}
      </View>
      {/* The signal word leads as a tag in its own colour, not as a bare sentence ("Pause."). */}
      <Text maxFontSizeMultiplier={1.3} style={styles.meta}>
        <Text style={[styles.tagWord, { color }]}>{TIMING_LABEL[s.nature]}</Text> · {s.meta}
      </Text>
    </View>
  );
}

export interface CycleInput {
  number: number;
  startsOn: string;
  endsOn: string | null;
}

/** The current cycle and the next as two bars end to end, with a line for today. */
export function CycleBar({ name, current, next, today }: { name: string; current: CycleInput; next: CycleInput | null; today: string }) {
  const m = cycleBar(current, next, today);
  const label = (n: number) => (n === 11 ? '11/2' : n === 22 ? '22/4' : n === 33 ? '33/6' : String(n));
  return (
    <View
      accessible
      accessibilityLabel={`${name} ${label(current.number)}. ${progressWords(m.progress)}.${next ? ` Next comes ${label(next.number)}.` : ''}`}
      style={styles.cycle}
    >
      <View style={styles.cycleTrack}>
        {m.segments.map((seg) => (
          <View
            key={seg.which}
            style={[styles.segment, { width: pct(seg.width) }, seg.which === 'now' ? styles.segNow : styles.segNext]}
          >
            <Text maxFontSizeMultiplier={1.3} style={[styles.segText, seg.which === 'now' && styles.segTextNow]} numberOfLines={1}>
              {seg.which === 'now' ? `Now ${label(seg.number)}` : `Next ${label(seg.number)}`}
            </Text>
          </View>
        ))}
        <View style={[styles.cycleToday, { left: pct(m.todayX) }]} />
      </View>
      <Text maxFontSizeMultiplier={1.3} style={styles.meta}>{progressWords(m.progress)}.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  axis: { height: 34, marginTop: 4 },
  axisLine: { position: 'absolute', top: 8, left: 0, right: 0, height: 1, backgroundColor: colors.hairline },
  today: { position: 'absolute', top: 0, width: 2, height: 17, backgroundColor: colors.gold },
  tick: { position: 'absolute', top: 4, width: 1, height: 9, backgroundColor: colors.parchmentMuted },
  // The tick starts 4 down, so 15 here lines its label up with the end labels at 19.
  tickLabel: { position: 'absolute', top: 15, left: -12, width: 26, textAlign: 'center', fontFamily: fonts.body, fontSize: 12, color: colors.parchmentMuted },
  endLabel: { position: 'absolute', top: 19, fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.parchment },
  row: { gap: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.hairline },
  rowHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowTitle: { flexShrink: 1, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.parchment },
  star: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.gold },
  track: { height: 14, borderRadius: 7, backgroundColor: colors.obsidian, overflow: 'hidden' },
  bar: { position: 'absolute', top: 0, bottom: 0, borderRadius: 7 },
  cutLeft: { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  cutRight: { borderTopRightRadius: 0, borderBottomRightRadius: 0 },
  cutFade: { position: 'absolute', top: 0, bottom: 0, width: 28 },
  exact: { position: 'absolute', top: 2, bottom: 2, width: 3, marginLeft: -1, borderRadius: 1, backgroundColor: colors.obsidian },
  meta: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
  tagWord: { fontFamily: fonts.bodyBold },
  cycle: { gap: 6 },
  cycleTrack: { flexDirection: 'row', height: 34, borderRadius: radius.sm, overflow: 'hidden', backgroundColor: colors.obsidian },
  segment: { justifyContent: 'center', paddingHorizontal: 8 },
  segNow: { backgroundColor: LENS_COLOR.road },
  segNext: { backgroundColor: T.surface, borderLeftWidth: 1, borderLeftColor: colors.hairline },
  segText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.parchmentMuted },
  segTextNow: { color: colors.parchment },
  cycleToday: { position: 'absolute', top: 0, bottom: 0, width: 3, marginLeft: -1, backgroundColor: colors.gold },
});
