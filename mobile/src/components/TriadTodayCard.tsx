import { StyleSheet, Text, View } from 'react-native';
import type { TriadToday } from '@/lib/triadTypes';
import { Disclosure } from '@/components/Disclosure';
import { LENS_TEXT, lensFromGlyph } from '@/components/Lens';
import { MotionLensIcon } from '@/components/LensMotion';
import { Glass } from '@/components/Glass';
import { firstSentence } from '@/lib/copyText';
import { labelStyle, colors, fonts, radius, space } from '@/theme/tokens';

function Lens({ glyph, accent, label, title, lines }: {
  glyph: string; accent: string; label: string; title: string; lines: (string | null)[];
}) {
  return (
    <View style={[styles.lens, { borderLeftColor: accent }]}>
      <View style={styles.lensHead}>
        {lensFromGlyph(glyph) ? <MotionLensIcon lens={lensFromGlyph(glyph)!} size={12} color={accent} /> : null}
        <Text style={[styles.lensLabel, { color: lensFromGlyph(glyph) ? LENS_TEXT[lensFromGlyph(glyph)!] : accent }]}>{label}</Text>
      </View>
      <Text style={styles.lensTitle}>{title}</Text>
      {lines.filter((l): l is string => !!l).map((l) => (
        <Text key={l} style={styles.body}>{l}</Text>
      ))}
    </View>
  );
}

export { firstSentence };

export function TriadTodayCard({ data, isToday = true }: { data: TriadToday; isToday?: boolean }) {
  // With the signal lamp, the detail below this card repeats what the lenses already say, so the
  // compact form keeps each one to its headline: the Moon has its own card, the Road has the
  // day-number card, and the sky has the transit list.
  //
  // All three lenses stay, whatever else is dropped. They did not always — the Road used to be
  // left out here on the grounds that it appeared elsewhere on the screen, which was true and
  // beside the point. A card titled "Today's Triad" showing two of three teaches the wrong thing
  // about the product, daily, to the people most likely to be learning it. One repeated line is
  // cheaper than that.
  const compact = !!data.signal;
  const [lead, restOfFrame] = compact ? firstSentence(data.frame) : [data.frame, ''];
  // With the signal lamp, Strategy and Authority are already written out above, so the checks that
  // are left are the two that are not: the Road and the sky.
  const shownSteps = compact
    ? data.steps.filter((t) => /^(Road|Sky) check/.test(t))
    : data.steps;
  const checks = shownSteps.length ? shownSteps : data.steps;
  const steps = (
    <View style={styles.steps}>
      <Text style={styles.stepsLabel}>{checks.length === 2 ? 'Your two checks' : 'Your four checks'}</Text>
      {checks.map((s, i) => (
        <View key={s} style={styles.stepRow}>
          <Text style={styles.stepNum}>{i + 1}</Text>
          <Text style={[styles.body, styles.stepText]}>{s}</Text>
        </View>
      ))}
    </View>
  );
  return (
    <Glass style={styles.card}>
      <Text style={styles.eyebrow}>{isToday ? 'Today\u2019s Triad' : 'This day\u2019s Triad'}</Text>
      <Text accessibilityRole="header" style={styles.title}>{isToday ? 'One frame for today' : 'One frame for this day'}</Text>
      <Text style={styles.frame}>{lead}</Text>

      <Lens
        glyph="◆" accent={colors.vehicle} label="The Vehicle" title={data.vehicle.heading}
        lines={[data.vehicle.strategy, data.vehicle.authority, compact ? null : data.vehicle.cue]}
      />
      <Lens
        glyph="▲" accent={colors.road} label="The Road"
        title={`Personal Day ${data.road.numberText}: ${data.road.label}`}
        // Compact takes the theme's first sentence, the same cut the frame above gets. The
        // day-number card below carries it in full, along with lean-in and watch-for.
        lines={compact
          ? [firstSentence(data.road.theme)[0]]
          : [data.road.theme, `Lean in: ${data.road.leanIn}`, `Watch for: ${data.road.watchFor}`]}
      />
      <Lens
        glyph="●" accent={colors.stoplight} label="The Stoplight"
        title={data.stoplight.lead ? data.stoplight.lead.title : 'A quiet sky'}
        lines={[
          data.stoplight.lead ? data.stoplight.lead.natureLine : data.stoplight.quiet,
          compact ? null : data.stoplight.moon,
          compact ? null : data.stoplight.lead ? data.stoplight.lead.invitation : null,
        ]}
      />

      {compact ? (
        <HowToUseToday data={data} />
      ) : (
        <>
          {steps}
          <Text style={styles.closing}>{data.closing}</Text>
        </>
      )}
    </Glass>
  );
}

/**
 * The rest of the day's frame, folded away: what is left of the frame after its first sentence, the
 * Vehicle's cue, the Road and sky checks, and the closing line. It sits at the foot of the signal lamp.
 */
export function HowToUseToday({ data }: { data: TriadToday }) {
  const [, restOfFrame] = firstSentence(data.frame);
  const checks = data.steps.filter((t) => /^(Road|Sky) check/.test(t));
  const shown = checks.length ? checks : data.steps;
  return (
    <Disclosure label="How to use today">
      {restOfFrame ? <Text style={styles.body}>{restOfFrame}</Text> : null}
      {data.vehicle.cue ? <Text style={styles.body}>{data.vehicle.cue}</Text> : null}
      <View style={styles.steps}>
        <Text style={styles.stepsLabel}>{shown.length === 2 ? 'Your two checks' : 'Your four checks'}</Text>
        {shown.map((s, i) => (
          <View key={s} style={styles.stepRow}>
            <Text style={styles.stepNum}>{i + 1}</Text>
            <Text style={[styles.body, styles.stepText]}>{s.replace(/^Sky check/, 'Stoplight check')}</Text>
          </View>
        ))}
      </View>
      <Text style={styles.body}>A word with a dotted underline explains itself when you tap it.</Text>
      <Text style={styles.closing}>{data.closing}</Text>
    </Disclosure>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: space.lg, gap: 14,
  },
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  frame: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 27, color: colors.parchment },
  lens: { gap: 6, paddingLeft: space.md, borderLeftWidth: 4 },
  lensHead: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  lensLabel: { ...labelStyle },
  lensTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  steps: { gap: 10, padding: space.md, borderRadius: radius.md, backgroundColor: colors.amethyst },
  stepsLabel: { ...labelStyle, color: colors.parchmentMuted },
  stepRow: { flexDirection: 'row', gap: 10 },
  stepNum: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 23, color: colors.parchmentMuted, width: 16 },
  stepText: { flex: 1 },
  closing: { fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: colors.parchmentMuted },
});
