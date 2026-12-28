import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FadeIn } from '@/components/FadeIn';
import { GoldButton } from '@/components/GoldButton';
import { LensIcon, type LensName } from '@/components/Lens';
import { OpenerArt } from '@/components/OpenerArt';
import { useOpenerWords } from '@/components/ReadingOpener';
import { Segmented } from '@/components/Segmented';
import { curlyQuotes } from '@/lib/copyText';
import { EASE } from '@/lib/motion';
import { openerLayout, titleSize } from '@/lib/opener';
import { colors, fonts, guidance, space } from '@/theme/tokens';

const OPTIONS = [
  { value: 'vehicle', label: 'Vehicle' },
  { value: 'road', label: 'Road' },
  { value: 'stoplight', label: 'Stoplight' },
] as const;
const NEXT: Record<LensName, string> = { vehicle: 'Next, your Road', road: 'Next, your Stoplight', stoplight: 'See them together' };
const OPEN_MS = 720;
const CLOSE_MS = 460;

interface Props {
  /** The reading to show, or null to close back into the gem. */
  lens: LensName | null;
  onLens: (lens: LensName) => void;
  onNext: () => void;
  width: number;
  height: number;
  /** The middle of the gem, from the top of the screen: the glass opens from there and closes back into it. */
  gemY: number;
  reduce: boolean;
  /** Said until the person's own Road sentence has loaded. */
  roadLine?: string;
}

/**
 * The gem opens into the three readings: the same cast glass, words and switch that live in Readings, one idea at a
 * time. It opens as a widening circle, done with sizes only so it stays smooth. Reduce Motion gets a plain fade.
 */
export function IntroGlass({ lens, onLens, onNext, width, height, gemY, reduce, roadLine }: Props) {
  const [shown, setShown] = useState<LensName | null>(lens);
  if (lens && lens !== shown) setShown(lens);
  const open = useSharedValue(0);
  const isOpen = lens !== null;
  useEffect(() => {
    const duration = reduce ? 200 : isOpen ? OPEN_MS : CLOSE_MS;
    open.value = withTiming(isOpen ? 1 : 0, { duration, easing: EASE });
    if (isOpen) return undefined;
    // Taken away once it has finished closing.
    const t = setTimeout(() => setShown(null), duration + 40);
    return () => clearTimeout(t);
  }, [isOpen, reduce, open]);

  // Large enough to reach the far corners from the gem.
  const r = Math.ceil(Math.hypot(width / 2, Math.max(gemY, height - gemY))) + 2;
  const hole = useAnimatedStyle(() => {
    const s = reduce ? 1 : 0.02 + 0.98 * open.value;
    return { opacity: reduce ? open.value : Math.min(1, open.value * 8), transform: [{ scale: s }] };
  });
  // The picture inside is held still while the circle around it grows.
  const offCenter = gemY - height / 2;
  const still = useAnimatedStyle(() => {
    const k = reduce ? 1 : 1 / (0.02 + 0.98 * open.value);
    // Scaled about the gem rather than about the middle of the page.
    return { transform: [{ translateY: offCenter * (1 - k) }, { scale: k }] };
  });

  if (!shown) return null;
  return (
    <Animated.View
      pointerEvents={isOpen ? 'auto' : 'none'}
      style={[styles.hole, { left: width / 2 - r, top: gemY - r, width: r * 2, height: r * 2, borderRadius: r }, hole]}
    >
      <Animated.View style={[styles.page, { left: r - width / 2, top: r - gemY, width, height }, still]}>
        <Page lens={shown} onLens={onLens} onNext={onNext} width={width} height={height} roadLine={roadLine} />
      </Animated.View>
    </Animated.View>
  );
}

function Page({ lens, onLens, onNext, width, height, roadLine }: Pick<Props, 'onLens' | 'onNext' | 'width' | 'height' | 'roadLine'> & { lens: LensName }) {
  const words = useOpenerWords(lens);
  const bottom = useSafeAreaInsets().bottom;
  const { lift, short } = openerLayout(width, height);
  if (!words) return null;
  const size = titleSize(words.title, width - space.lg * 2, short);
  const line = words.line || (lens === 'road' ? roadLine ?? '' : '');
  return (
    <>
      <OpenerArt lens={lens} width={width} lift={lift} />
      <View style={[styles.foot, { paddingBottom: Math.max(bottom, space.sm) + space.sm }]}>
        <FadeIn key={lens}>
        <View style={styles.words}>
          <View style={styles.eyebrowRow}>
            <LensIcon lens={lens} size={14} />
            <Text maxFontSizeMultiplier={1.3} style={styles.eyebrow}>{words.eyebrow}</Text>
          </View>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1} style={[styles.title, size === 72 ? styles.t72 : size === 60 ? styles.t60 : styles.t46]}>
            {words.title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={[styles.line, short && styles.lineShort]}>{curlyQuotes(line)}</Text>
        </View>
        </FadeIn>
        <Segmented options={OPTIONS} value={lens} onChange={onLens} />
        <GoldButton label={NEXT[lens]} onPress={onNext} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  hole: { position: 'absolute', overflow: 'hidden', backgroundColor: colors.obsidian },
  page: { position: 'absolute', backgroundColor: colors.obsidian },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, gap: space.md },
  words: { gap: 6 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrow: { fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.parchment, opacity: 0.85 },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], color: colors.parchment },
  t72: { fontSize: 72, lineHeight: 78, letterSpacing: -1.6 },
  t60: { fontSize: 60, lineHeight: 66, letterSpacing: -1.4 },
  t46: { fontSize: 46, lineHeight: 50, letterSpacing: -1.1 },
  line: { ...guidance, fontSize: 20, lineHeight: 28, color: colors.parchment },
  lineShort: { fontSize: 17, lineHeight: 25 },
});
