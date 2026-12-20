import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { trackAction } from '@/lib/track';
import { FadeIn } from '@/components/FadeIn';
import { GoldButton } from '@/components/GoldButton';
import { LENS_TEXT } from '@/components/Lens';
import { MotionLensIcon } from '@/components/LensMotion';
import { AccentView } from '@/components/AccentView';
import { TriadSeal } from '@/components/TriadSeal';
import { buildReveal, type RevealChart } from '@/lib/reveal';
import { lensTap } from '@/lib/haptics';
import { useReduceMotion } from '@/lib/motion';
import { colors, fonts, labelStyle, radius, space } from '@/theme/tokens';

const LENS_ACCENT = { vehicle: colors.vehicle, road: colors.road, stoplight: colors.stoplight } as const;
/** Gap between one lens landing and the next. */
const STEP_MS = 1000;

interface Props {
  chart: RevealChart;
  birthTimeKnown: boolean;
  firstName?: string | null;
  onContinue: () => void;
  onShare: () => void;
}

/**
 * Right after the chart is built: the three lenses land one at a time, each with one fact from this
 * person's own chart, and then the two choices: go to Today, or share the Triad card.
 * The seal above them assembles as they land: each lens starts hollow and fills in with its card, with a
 * small tap, so the Triad is seen coming together. With Reduce Motion on, everything is simply there at once.
 */
export function RevealView({ chart, birthTimeKnown, firstName, onContinue, onShare }: Props) {
  const stages = buildReveal(chart, birthTimeKnown);
  const reduce = useReduceMotion();
  const [landed, setLanded] = useState(reduce ? stages.length : 0);
  useEffect(() => { trackAction('reveal_seen'); }, []);
  useEffect(() => {
    if (reduce) { setLanded(stages.length); return; }
    const timers = stages.map((s, i) => setTimeout(() => { lensTap(s.lens); setLanded(i + 1); }, 500 + i * STEP_MS));
    return () => timers.forEach(clearTimeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);
  const lit = (lens: string) => stages.findIndex((s) => s.lens === lens) < landed;
  return (
    <View style={styles.wrap}>
      <FadeIn>
        <View style={styles.head}>
          <TriadSeal size={72} lenses={{ vehicle: lit('vehicle'), road: lit('road'), stoplight: lit('stoplight') }} />
          <Text accessibilityRole="header" style={styles.title}>
            {firstName ? `${firstName}, this is your Triad` : 'This is your Triad'}
          </Text>
        </View>
      </FadeIn>
      {stages.map((s, i) => (
        <FadeIn key={s.lens} delay={500 + i * STEP_MS}>
          <AccentView
            accessible
            accessibilityLabel={`${s.label}. ${s.hero}. ${s.line}`}
            accent={LENS_ACCENT[s.lens]}
            style={styles.card}
          >
            <View style={styles.labelRow}>
              <MotionLensIcon lens={s.lens} size={16} enter delay={500 + i * STEP_MS} />
              <Text style={[styles.label, { color: LENS_TEXT[s.lens] }]}>{s.label}</Text>
            </View>
            <Text style={styles.hero} adjustsFontSizeToFit numberOfLines={1} minimumFontScale={0.7}>{s.hero}</Text>
            <Text style={styles.line}>{s.line}</Text>
          </AccentView>
        </FadeIn>
      ))}
      <FadeIn delay={500 + stages.length * STEP_MS}>
        <View style={styles.actions}>
          <GoldButton label="See my day" onPress={onContinue} />
          <GoldButton label="Share my Triad card" variant="ghost" onPress={onShare} />
        </View>
      </FadeIn>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm, paddingTop: space.xs },
  head: { alignItems: 'center', gap: space.sm, paddingBottom: space.xs },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 32, color: colors.parchment, textAlign: 'center' },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.hairline,
    paddingVertical: space.md, paddingHorizontal: space.lg, gap: 2,
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  label: { ...labelStyle, fontSize: 15 },
  hero: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 28, lineHeight: 34, color: colors.parchment },
  line: { fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.parchmentMuted },
  actions: { gap: space.sm, paddingTop: space.xs },
});
