import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import { usePathname } from 'expo-router';
import Animated, { Easing, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { LampOpening } from '@/components/LampOpening';
import { LogoLight, LOGO_IMAGE, LOGO_LENS } from '@/components/GlassLogo';
import { POINT } from '@/components/TriadParts';
import { lampGlass, LIGHT_OF } from '@/lib/introTriad';
import { EASE, isReduceMotion } from '@/lib/motion';
import {
  catching, DIAL_MS, dialLogo, LAMP_MS, LEAVE_MS, LIGHTS_MS, LOGO_RATIO, LOGO_WIDTH, lightSpot, nearing, SWEEP, sweep, WAIT_MS,
} from '@/lib/opening';
import { finishOpening, onOpening, openingDial, openingLamp, type DialPlace } from '@/lib/openingStage';
import type { LampState } from '@/lib/triadTypes';
import { useOpeningDone } from '@/lib/useOpeningDone';
import { useSheet } from '@/lib/useSheet';
import { colors } from '@/theme/tokens';

const SWEEP_SHEET: number = require('../../assets/images/opening/sweep.webp');
/** The longest the loading picture stays for the logo's own pictures to be ready. */
const PATIENCE_MS = 600;
/** The gold letters, and the dark and lit picture of each light. */
const PICTURES = 7;

type Ending = { to: 'lamp'; state: LampState } | { to: 'dial'; place: DialPlace } | { to: 'fade' };

/** The light crossing the gold: one picture fading into the next. */
function Sweep({ sheet, width, height, t, over = false }: { sheet: ImageRef; width: number; height: number; t: SharedValue<number>; over?: boolean }) {
  const place = useAnimatedStyle(() => {
    const s = sweep(t.value);
    const i = over ? s.index + 1 : s.index;
    return { opacity: s.light * (over ? s.blend : 1), transform: [{ translateX: -(i % SWEEP.columns) * width }, { translateY: -Math.floor(i / SWEEP.columns) * height }] };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: width * SWEEP.columns, height: height * SWEEP.rows }, place]}>
      <Image source={sheet} style={StyleSheet.absoluteFill} contentFit="fill" />
    </Animated.View>
  );
}

function Light({ index, t, go, ending, onLoad }: { onLoad: () => void; index: number; t: SharedValue<number>; go: SharedValue<number>; ending: Ending | null }) {
  const own = ending?.to === 'lamp' && LOGO_LENS[index] === LIGHT_OF[ending.state];
  const lamp = ending?.to === 'lamp';
  const on = useDerivedValue(() => catching(index, t.value).on * (lamp && !own ? nearing(go.value).others : 1));
  const glow = useDerivedValue(() => {
    const c = catching(index, t.value);
    return Math.min(1, 0.7 * c.bloom + 0.34 * c.on) * (lamp && !own ? nearing(go.value).others : 1);
  });
  const shown = useAnimatedStyle(() => {
    if (!lamp) return { opacity: 1 };
    const n = nearing(go.value);
    return { opacity: own ? n.own : n.logo };
  });
  return <Animated.View style={[styles.point, shown]}><LogoLight index={index} width={LOGO_WIDTH} on={on} glow={glow} onLoad={onLoad} /></Animated.View>;
}

/**
 * The opening, over whatever screen the app starts on. It begins on exactly the picture the phone shows while the app
 * loads, so nothing jumps. See lib/opening for the order. A touch anywhere ends it at once. With Reduce Motion the logo is
 * simply shown lit and fades. Plays once each time the app starts, and is hidden from screen readers, which can read the
 * screen under it from the first moment.
 */
export function Opening({ onReady }: { onReady: () => void }) {
  const done = useOpeningDone();
  return done ? null : <Playing onReady={onReady} />;
}

function Playing({ onReady }: { onReady: () => void }) {
  const { width, height } = useWindowDimensions();
  const pathname = usePathname();
  const path = useRef(pathname);
  path.current = pathname;
  const [pictures, setPictures] = useState(0);
  const loaded = useCallback(() => setPictures((n) => n + 1), []);
  const [late, setLate] = useState(false);
  const [ending, setEnding] = useState<Ending | null>(null);
  const sheet = useSheet(SWEEP_SHEET, true);
  const t = useSharedValue(0);
  const go = useSharedValue(0);
  /** The logo's way to the dial, quick to start and gentle to land. */
  const travel = useSharedValue(0);
  const veil = useSharedValue(1);
  const leaving = useRef(false);

  const leave = useCallback((ms: number) => {
    if (leaving.current) return;
    leaving.current = true;
    veil.value = withTiming(0, { duration: ms, easing: EASE });
    setTimeout(finishOpening, ms);
  }, [veil]);

  useEffect(() => {
    const timer = setTimeout(() => setLate(true), PATIENCE_MS);
    return () => clearTimeout(timer);
  }, []);

  const ready = late || (pictures >= PICTURES && sheet !== null);
  const begun = useRef(onReady);
  begun.current = onReady;
  // The lights, and then the choice of what they become.
  useEffect(() => {
    if (!ready) return undefined;
    begun.current();
    const timers: ReturnType<typeof setTimeout>[] = [];
    const after = (ms: number, run: () => void) => { timers.push(setTimeout(run, ms)); };
    if (isReduceMotion()) {
      t.value = withTiming(LIGHTS_MS / 1000, { duration: 0 });
      after(500, () => leave(300));
      return () => timers.forEach(clearTimeout);
    }
    // Two frames later, so the first movement is not lost while the loading picture lifts.
    after(34, () => { t.value = withTiming(LIGHTS_MS / 1000, { duration: LIGHTS_MS, easing: Easing.linear }); });
    let chosen = false;
    const choose = (last: boolean) => {
      if (chosen || leaving.current) return;
      const state = path.current === '/today' ? openingLamp() : null;
      const place = path.current === '/welcome' ? openingDial() : null;
      const next: Ending | null = state ? { to: 'lamp', state } : place ? { to: 'dial', place } : last || !['/', '/today', '/welcome'].includes(path.current) ? { to: 'fade' } : null;
      if (!next) return;
      chosen = true;
      setEnding(next);
    };
    let stop: (() => void) | undefined;
    after(LIGHTS_MS + 34, () => { stop = onOpening(() => choose(false)); choose(false); });
    after(LIGHTS_MS + WAIT_MS, () => choose(true));
    return () => { timers.forEach(clearTimeout); stop?.(); };
  }, [ready, leave, t]);

  // What it becomes.
  useEffect(() => {
    if (!ending) return undefined;
    if (ending.to === 'fade') { leave(LEAVE_MS); return undefined; }
    const ms = ending.to === 'lamp' ? LAMP_MS : DIAL_MS;
    go.value = withTiming(1, { duration: ms, easing: Easing.linear });
    if (ending.to === 'dial') travel.value = withTiming(1, { duration: ms, easing: EASE });
    // The lamp and the logo now stand exactly over the real ones, so the last of it can lift quickly.
    const timer = setTimeout(() => leave(ending.to === 'lamp' ? 180 : 90), ms);
    return () => clearTimeout(timer);
  }, [ending, go, travel, leave]);

  const at = lightSpot(ending?.to === 'lamp' ? LOGO_LENS.indexOf(LIGHT_OF[ending.state]) : 1, LOGO_WIDTH);
  const glass = lampGlass(ending?.to === 'lamp' ? ending.state : 'slow', width);
  const dial = ending?.to === 'dial' ? ending.place : null;
  /** The letters fill half the dial, as they do on the welcome screen. */
  const dialScale = dial ? dialLogo(dial.size) / LOGO_WIDTH : 1;
  const dialY = dial ? dial.centerY : height / 2;
  const kind = ending?.to ?? null;
  const stage = useAnimatedStyle(() => {
    if (kind === 'lamp') {
      // Scaled about today's light, which itself moves to where the lamp stands.
      const { near } = nearing(go.value);
      const k = Math.pow(glass.radius / at.radius, near);
      const x = at.x * (1 - near);
      const y = height / 2 + at.y + (glass.y - height / 2 - at.y) * near;
      return { transform: [{ translateX: x - at.x * k }, { translateY: y - at.y * k }, { scale: k }] };
    }
    const e = travel.value;
    return { transform: [{ translateX: 0 }, { translateY: height / 2 + (dialY - height / 2) * e }, { scale: 1 + (dialScale - 1) * e }] };
  });
  const letters = useAnimatedStyle(() => ({ opacity: kind === 'lamp' ? nearing(go.value).logo : 1 }));
  const back = useAnimatedStyle(() => ({ opacity: kind === 'dial' ? 1 - Math.min(1, Math.max(0, (go.value - 0.1) / 0.6)) : 1 }));
  const lampStage = useDerivedValue(() => nearing(go.value));
  const whole = useAnimatedStyle(() => ({ opacity: veil.value }));

  const h = LOGO_WIDTH / LOGO_RATIO;
  return (
    <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, whole]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.back, back]} />
      <Animated.View style={[styles.middle, stage]}>
        <Animated.View style={[{ position: 'absolute', left: -LOGO_WIDTH / 2, top: -h / 2, width: LOGO_WIDTH, height: h, overflow: 'hidden' }, letters]}>
          <Image source={LOGO_IMAGE} style={StyleSheet.absoluteFill} contentFit="fill" onLoad={loaded} />
          {sheet ? <><Sweep sheet={sheet} width={LOGO_WIDTH} height={h} t={t} /><Sweep sheet={sheet} width={LOGO_WIDTH} height={h} t={t} over /></> : null}
        </Animated.View>
        {LOGO_LENS.map((lens, i) => <Light key={lens} index={i} t={t} go={go} ending={ending} onLoad={loaded} />)}
      </Animated.View>
      {ending?.to === 'lamp' ? (
        <LampOpening state={ending.state} width={width} from={{ x: width / 2 + at.x, y: height / 2 + at.y, radius: at.radius }} stage={lampStage} />
      ) : null}
      <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={() => leave(180)}><View /></Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  back: { backgroundColor: colors.obsidian },
  middle: { position: 'absolute', left: '50%', top: 0, ...POINT },
  point: { position: 'absolute', left: 0, top: 0, ...POINT },
});
