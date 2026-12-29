import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Chevron } from '@/components/Chevron';
import { LENS_LABEL, type LensName } from '@/components/Lens';
import { MotionLensIcon } from '@/components/LensMotion';
import { Pressable } from '@/components/Pressable';
import { lampTally, PHRASE, WORD } from '@/components/SignalLamp';
import { lensTap } from '@/lib/haptics';
import { animateLayout } from '@/lib/motion';
import { leadLamp, leadReason } from '@/lib/signalHero';
import type { DailySignal, Lamp } from '@/lib/triadTypes';
import { colors, fonts, labelStyle, radius, space, TYPE } from '@/theme/tokens';

/** Always Vehicle, Road, Stoplight: the order the brand names them. */
const LENSES: LensName[] = ['vehicle', 'road', 'stoplight'];

interface Props {
  /** null while the day is still being read: the space is held so nothing jumps when it arrives. */
  signal: DailySignal | null;
  /** The day's frame in one sentence. */
  frame?: string | null;
  /** What each lens opens into. */
  details?: Partial<Record<LensName, ReactNode>>;
  /** The day stepper, which sits between the lenses and the rest. */
  dayBar: ReactNode;
  footer?: ReactNode;
  /** Shown under the lenses until the person opens one for the first time. */
  hint?: string | null;
  /** Called when a lens is opened. */
  onLensOpened?: () => void;
}

/**
 * The words under the big glass lamp: one huge word, what it means, the reason that matters most, and the three
 * lenses. Tap a lens to read its whole day. These are conditions, never a decision: the words say so.
 */
export function SignalHero({ signal, frame, details, dayBar, footer, hint, onLensOpened }: Props) {
  const [open, setOpen] = useState<LensName | null>(null);

  if (!signal) {
    return (
      <View style={styles.wrap}>
        <View style={styles.waiting} accessibilityLiveRegion="polite">
          <Text maxFontSizeMultiplier={1.3} style={styles.phrase}>Reading the sky…</Text>
        </View>
        {dayBar}
      </View>
    );
  }

  const { overall } = signal;
  const note = leadLamp(signal).note ?? signal.stoplight.note;
  const reason = leadReason(signal);
  const lampOf = (lens: LensName): Lamp | null => signal[lens];
  const openLamp = open ? lampOf(open) : null;

  return (
    <View style={styles.wrap}>
      <View
        accessible
        accessibilityRole="header"
        accessibilityLiveRegion="polite"
        accessibilityLabel={`Overall signal: ${WORD[overall.state]}. ${PHRASE[overall.state]}. ${reason}${note ? ` ${note}` : ''}`}
        style={styles.headline}
      >
        {/* Already enormous, so it does not grow with the phone's text size; the lines under it do. */}
        <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit style={styles.word}>{WORD[overall.state]}</Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.phrase}>{PHRASE[overall.state]}</Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.reason}>{reason}</Text>
        {note ? <Text maxFontSizeMultiplier={1.3} style={styles.reason}>{note}</Text> : null}
      </View>

      <View style={styles.lenses}>
        {LENSES.map((lens) => {
          const lamp = lampOf(lens);
          const word = lamp ? WORD[lamp.state] : 'Not read';
          const isOpen = open === lens;
          return (
            <Pressable
              key={lens}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              accessibilityLabel={`${LENS_LABEL[lens]}, ${word}. ${isOpen ? 'Expanded.' : 'Double tap to read.'}`}
              onPress={() => {
                lensTap(lens);
                animateLayout();
                setOpen(isOpen ? null : lens);
                if (!isOpen) onLensOpened?.();
              }}
              style={({ pressed }) => [styles.lens, isOpen && styles.lensOpen, pressed && { opacity: 0.7 }]}
            >
              <View style={styles.lensHead}>
                <MotionLensIcon lens={lens} size={12} replayKey={lamp?.state ?? null} />
                <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={styles.lensName}>{LENS_LABEL[lens].replace('The ', '')}</Text>
              </View>
              <Text maxFontSizeMultiplier={1.2} numberOfLines={1} adjustsFontSizeToFit style={styles.lensWord}>{word}</Text>
              <Chevron open={isOpen} style={styles.chevron} />
            </Pressable>
          );
        })}
      </View>

      {hint && !open ? <Text maxFontSizeMultiplier={1.3} style={styles.hint}>{hint}</Text> : null}

      {open ? (
        <View style={styles.panel}>
          {/* The lead lens is already quoted under the big word, so opening it does not say it twice. */}
          {openLamp?.reason !== reason ? (
            <Text maxFontSizeMultiplier={1.3} style={styles.panelText}>
              {openLamp ? openLamp.reason : 'Your Vehicle needs your Human Design chart to read.'}
            </Text>
          ) : null}
          {openLamp?.note && openLamp.note !== note ? <Text maxFontSizeMultiplier={1.3} style={styles.panelNote}>{openLamp.note}</Text> : null}
          {details?.[open]}
        </View>
      ) : null}

      {dayBar}

      <View style={styles.foot}>
        {frame ? <Text maxFontSizeMultiplier={1.3} style={styles.frame}>{frame}</Text> : null}
        <Text maxFontSizeMultiplier={1.3} style={styles.panelNote}>{lampTally(signal)}</Text>
      </View>
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  waiting: { minHeight: 200, alignItems: 'center', justifyContent: 'center' },
  headline: { alignItems: 'center', gap: 4 },
  word: {
    fontFamily: fonts.display, fontSize: TYPE.signal, lineHeight: 122, letterSpacing: -2.5,
    color: colors.parchment, textAlign: 'center', alignSelf: 'stretch',
    // The line box is taller than the letters; this takes back a little of the empty part, leaving the
    // same clear space above the line below as that line has around it.
    marginBottom: -2,
  },
  phrase: { fontFamily: fonts.bodyMedium, fontSize: 20, lineHeight: 28, color: colors.parchment, textAlign: 'center' },
  reason: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted, textAlign: 'center', maxWidth: 310 },
  lenses: { flexDirection: 'row', gap: space.sm },
  lens: { flex: 1, minHeight: 76, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, paddingVertical: space.xs },
  lensOpen: { backgroundColor: 'rgba(245,245,243,0.07)' },
  lensHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lensName: { ...labelStyle, color: colors.parchmentMuted },
  lensWord: { fontFamily: fonts.display, fontSize: 24, lineHeight: 32, color: colors.parchment },
  chevron: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 18, color: colors.parchmentMuted },
  hint: {
    alignSelf: 'center', overflow: 'hidden', paddingVertical: 10, paddingHorizontal: space.lg, borderRadius: radius.lg,
    backgroundColor: colors.picked, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: colors.parchment,
  },
  panel: { gap: space.md, paddingBottom: space.sm },
  panelText: { fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.parchment },
  panelNote: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  foot: { gap: space.xs },
  frame: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 26, color: colors.parchment },
});
