import { useCallback, useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { PanResponder, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image, type ImageRef } from 'expo-image';
import { useIsFocused } from 'expo-router';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, withDelay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { select } from '@/lib/haptics';
import { useReduceMotion } from '@/lib/motion';
import { COSMIC_ANGLE, DEGREES_PER_POINT, EARTHLY_ANGLE, faceAngle, faceIndex, facingOf, isTurning, restIndex, STAR, starFrame } from '@/lib/star';

const SHEET: number = require('../../assets/images/star/star.webp');
/** The two rest positions, each cut from the sheet. One of them shows whenever the sheet is not loaded. */
const STILL = {
  earthly: require('../../assets/images/star/earthly.webp') as number,
  cosmic: require('../../assets/images/star/cosmic.webp') as number,
} as const;

/** The sheet is loaded when the star is this many screens away or nearer, and let go past the second number. */
const LOAD_WITHIN = 0.75;
const DROP_BEYOND = 1.75;

/** The star turns by itself once, the first time it is seen after the app opens. It then stays as it was left. */
let arrived = false;
let leftAt = EARTHLY_ANGLE;

/** Where the star stands when its card is drawn. */
export function startAngle(): number {
  return arrived ? leftAt : COSMIC_ANGLE;
}

/**
 * The whole sheet, about 52 MB once unpacked, for as long as `wanted` is true. It is unpacked once and shared by both
 * layers, and handed back the moment it is not wanted.
 */
function useSheet(wanted: boolean): ImageRef | null {
  const [sheet, setSheet] = useState<ImageRef | null>(null);
  useEffect(() => {
    if (!wanted) return undefined;
    let live = true;
    let held: ImageRef | null = null;
    Image.loadAsync(SHEET)
      .then((ref) => {
        if (!live) { ref.release(); return; }
        held = ref;
        setSheet(ref);
      })
      .catch(() => undefined); // The still picture stays, and the next visit tries again.
    return () => {
      live = false;
      setSheet(null);
      // After the layers that draw it have gone.
      setTimeout(() => held?.release(), 0);
    };
  }, [wanted]);
  return sheet;
}

/** One picture from the sheet. `over` is the next picture, laid on top as the star moves between the two. */
function Picture({ sheet, angle, over = false }: { sheet: ImageRef; angle: SharedValue<number>; over?: boolean }) {
  const place = useAnimatedStyle(() => {
    const f = starFrame(angle.value);
    const i = over ? f.next : f.index;
    return {
      opacity: over ? f.blend : 1,
      transform: [{ translateX: -(i % STAR.columns) * STAR.width }, { translateY: -Math.floor(i / STAR.columns) * STAR.height }],
    };
  });
  return (
    <Animated.View style={[styles.sheet, place]}>
      <Image source={sheet} style={StyleSheet.absoluteFill} contentFit="fill" />
    </Animated.View>
  );
}

/** The one turn on arrival, once the whole star is on the screen. */
function turnIfSeen(box: View | null, height: number, angle: SharedValue<number>) {
  box?.measureInWindow((_x, top, _w, h) => {
    if (arrived || h === 0 || top < 40 || top + h > height - 60) return;
    arrived = true;
    leftAt = EARTHLY_ANGLE;
    angle.value = withDelay(250, withTiming(EARTHLY_ANGLE, { duration: 1700, easing: Easing.inOut(Easing.cubic) }));
  });
}

/**
 * The Merkabah in glass: amber pointing down for the Earthly Vehicle, ivory pointing up for the Cosmic. Slide a finger
 * across it to turn it, or tap it to bring the other vehicle to the front. It always settles with one facing the reader.
 */
export function MerkabahStar({ angle, checkSeen }: {
  angle: SharedValue<number>;
  /** The page calls this as it scrolls, so the star can wait to turn until it is on the screen. */
  checkSeen: MutableRefObject<(() => void) | null>;
}) {
  const reduce = useReduceMotion();
  const { height } = useWindowDimensions();
  const box = useRef<View | null>(null);
  /** The rest position the star is at, or on its way to. */
  const [index, setIndex] = useState(() => (arrived ? faceIndex(leftAt) : 0));
  /** The last vehicle that was felt passing the front, so each one gives a single tick. */
  const felt = useRef(index);
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;

  const settle = useCallback((to: number, speed = 0) => {
    const goal = faceAngle(to);
    arrived = true;
    leftAt = goal;
    setIndex(to);
    if (felt.current !== to) { felt.current = to; select(); }
    angle.value = reduceRef.current ? goal : withSpring(goal, { stiffness: 70, damping: 15, mass: 1, velocity: speed });
  }, [angle]);

  const focused = useIsFocused();
  const [near, setNear] = useState(false);
  const sheet = useSheet(near && focused);
  const ready = sheet !== null;

  useEffect(() => {
    if (arrived) return;
    if (reduce) {
      angle.value = EARTHLY_ANGLE;
      return;
    }
    // The first turn needs the sheet, so it waits for it.
    if (!ready) return;
    turnIfSeen(box.current, height, angle);
  }, [angle, height, ready, reduce]);

  useEffect(() => {
    const check = () => {
      box.current?.measureInWindow((_x, top, _w, h) => {
        if (h === 0) return;
        const gap = Math.max(top - height, -(top + h), 0) / height;
        if (gap <= LOAD_WITHIN) setNear(true);
        else if (gap > DROP_BEYOND) setNear(false);
      });
      if (!arrived && !reduce && ready) turnIfSeen(box.current, height, angle);
    };
    // The page calls this on every step of a scroll. Looking about ten times a second is enough.
    let timer: ReturnType<typeof setTimeout> | null = null;
    checkSeen.current = () => { timer ??= setTimeout(() => { timer = null; check(); }, 90); };
    check();
    return () => { checkSeen.current = null; if (timer) clearTimeout(timer); };
  }, [angle, checkSeen, focused, height, ready, reduce]);

  const from = useRef(0);
  const movedAt = useRef(0);
  const releasedAt = useRef(0);
  const pan = useMemo(
    () =>
      PanResponder.create({
        // Only a sideways slide is taken. A touch that goes up or down still scrolls the page.
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_e, g) => isTurning(g.dx, g.dy),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          cancelAnimation(angle);
          arrived = true;
          from.current = angle.value;
        },
        onPanResponderMove: (_e, g) => {
          const at = from.current + g.dx * DEGREES_PER_POINT;
          angle.value = at;
          movedAt.current = Date.now();
          const passing = faceIndex(at);
          if (passing !== felt.current) { felt.current = passing; select(); }
        },
        onPanResponderRelease: (_e, g) => {
          releasedAt.current = Date.now();
          // The speed is the last one measured, so a finger that stopped before lifting has none.
          const speed = Date.now() - movedAt.current > 80 ? 0 : g.vx * 1000 * DEGREES_PER_POINT;
          settle(restIndex(from.current + g.dx * DEGREES_PER_POINT, speed), speed);
        },
        onPanResponderTerminate: (_e, g) => settle(faceIndex(from.current + g.dx * DEGREES_PER_POINT)),
      }),
    [angle, settle],
  );

  /** A tap brings the other vehicle round. The end of a slide is not a tap. */
  const tapped = () => {
    if (Date.now() - releasedAt.current > 300) settle(index + 1);
  };

  const facing = facingOf(index) === 'earthly' ? 'Earthly' : 'Cosmic';
  return (
    <View
      ref={box}
      {...pan.panHandlers}
      onLayout={() => checkSeen.current?.()}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Your Merkabah, a glass star made of your two vehicles"
      accessibilityValue={{ text: `${facing} Vehicle facing you` }}
      accessibilityHint="Swipe up or down to turn it"
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => settle(index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
      style={styles.touch}
    >
      <Pressable accessible={false} onPress={tapped} style={styles.window}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {sheet ? (
            <>
              <Picture sheet={sheet} angle={angle} />
              <Picture sheet={sheet} angle={angle} over />
            </>
          ) : null}
          {/* Always there, so the star is never missing while the sheet loads. Hidden, not removed, while it turns. */}
          <Image source={STILL[arrived || reduce ? facingOf(index) : 'cosmic']} style={[StyleSheet.absoluteFill, { opacity: ready ? 0 : 1 }]} contentFit="fill" />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  /** As wide as the card, so a slide can start beside the star. */
  touch: { alignSelf: 'stretch', alignItems: 'center' },
  window: { width: STAR.width, height: STAR.height, overflow: 'hidden' },
  sheet: { position: 'absolute', left: 0, top: 0, width: STAR.width * STAR.columns, height: STAR.height * STAR.rows },
});
