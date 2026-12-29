import type { MutableRefObject, ReactNode, RefObject } from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useIsFocused, useSegments } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glow } from '@/components/Glow';
import { RoomArtLayer, SkySun } from '@/components/RoomArt';
import { ParallaxLayer } from '@/components/ParallaxLayer';
import { PicturesContext, useAppAway } from '@/components/RoomPicture';
import { TopFade } from '@/components/TopFade';
import { useReduceMotion } from '@/lib/motion';
import { PARALLAX } from '@/lib/parallax';
import { tabBarRoom } from '@/lib/tabBar';
import { useSkyLook } from '@/lib/useSkyLook';
import { ROOMS, type RoomName } from '@/theme/rooms';
import { colors, space, themes } from '@/theme/tokens';
import { ROOM_THEME, RoomThemeContext } from '@/theme/RoomTheme';

/** Obsidian page with a soft amethyst glow at the top and a scrolling body. */
interface ScreenProps {
  children: ReactNode;
  /** Pass both to enable pull-to-refresh. */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Lets a screen scroll itself (for jump links). */
  scrollRef?: RefObject<ScrollView | null>;
  /** Kept up to date with the current scroll position. */
  scrollOffset?: MutableRefObject<number>;
  /** Called on every scroll with the new vertical position. */
  onScrollY?: (y: number) => void;
  /** Drawn over the top of the scrolling body, for things that stay pinned. */
  overlay?: ReactNode;
  /** Which room this screen is: sets its light and line art. Defaults to the night sky. */
  room?: RoomName;
  /** Dims the line art (the stars) for screens that are mostly text, so no dot sits on a letter. */
  quietArt?: boolean;
  /**
   * Draws the time-of-day sun. Only Today asks for it: on onboarding and other sky screens it sat behind the
   * logo, the step bars and the headings.
   */
  sun?: boolean;
  /**
   * A full-width picture that starts at the very top of the phone, behind the clock, and scrolls with the page.
   * Pulled down, it stretches instead of leaving a gap. Leave room for it at the top of the body.
   */
  hero?: ReactNode;
  heroHeight?: number;
}

export function Screen({ children, refreshing = false, onRefresh, scrollRef, scrollOffset, onScrollY, overlay, room = 'sky', quietArt = false, sun = false, hero, heroHeight = 0 }: ScreenProps) {
  const { width } = useWindowDimensions();
  const focused = useIsFocused();
  const away = useAppAway();
  const scrollY = useSharedValue(0);
  const reduce = useReduceMotion();
  // Every page runs to the very bottom of the phone, so nothing is cut at a line above the home bar. It leaves room at
  // its end: on a tab, enough for the last button to be scrolled above the floating tab bar.
  const insetBottom = useSafeAreaInsets().bottom;
  const inTabs = (useSegments() as string[])[0] === '(tabs)';
  const heroMove = useAnimatedStyle(() => {
    const y = scrollY.value;
    return y < 0 && heroHeight > 0
      ? { transform: [{ translateY: 0 }, { scale: 1 - y / heroHeight }] }
      : { transform: [{ translateY: -y }, { scale: 1 }] };
  });
  const base = ROOMS[room];
  // Today's sky follows the time of day; every other room keeps its own fixed light.
  const sky = useSkyLook(room === 'sky');
  const isSky = room === 'sky';
  // By day the purple pool fades back so the warm light shows; at night it is the full purple.
  const glows = isSky
    ? [{ ...base.glows[0], opacity: base.glows[0].opacity * sky.purple }, ...(sky.glow.opacity > 0.005 ? [sky.glow] : [])]
    : base.glows;
  const artOpacity = (isSky ? sky.starOpacity : 1) * (quietArt ? 0.3 : 1);
  return (
    <PicturesContext.Provider value={focused || !away}>
    <RoomThemeContext.Provider value={themes[ROOM_THEME[room]]}>
    <View style={styles.root}>
      <ParallaxLayer scrollY={scrollY} factor={reduce ? 0 : PARALLAX.glow}>
        {glows.map((g, i) => (
          <Glow key={i} color={g.color} opacity={g.opacity} cx={g.cx} style={styles.glow} />
        ))}
      </ParallaxLayer>
      <ParallaxLayer scrollY={scrollY} factor={reduce ? 0 : PARALLAX.art}>
        <RoomArtLayer kind={base.art} color={base.artColor} width={width} opacity={artOpacity} paused={!focused} />
        {isSky && sun ? <SkySun color={sky.glow.color} width={width} sun={sky.sun} /> : null}
      </ParallaxLayer>
      {hero ? <Animated.View pointerEvents="none" style={[styles.hero, { height: heroHeight }, heroMove]}>{hero}</Animated.View> : null}
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          ref={scrollRef}
          scrollEventThrottle={16}
          onScroll={(e) => {
            const y = e.nativeEvent.contentOffset.y;
            scrollY.value = y;
            if (scrollOffset) scrollOffset.current = y;
            onScrollY?.(y);
          }}
          contentContainerStyle={[styles.content, { paddingBottom: inTabs ? tabBarRoom(insetBottom, Platform.OS === 'ios') : space.xxl + insetBottom }]}
          keyboardShouldPersistTaps="handled"
          // iPhone: makes room for the keyboard and brings the field being typed in into view.
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.parchment} />
            ) : undefined
          }
        >
          {children}
        </ScrollView>
        <TopFade glows={glows} scrollY={scrollY} reduce={reduce} from={hero ? heroHeight * 0.75 : 0} />
        {overlay}
      </SafeAreaView>
    </View>
    </RoomThemeContext.Provider>
    </PicturesContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.obsidian },
  // TopFade copies this glow under the status bar, so its height there must match.
  glow: { height: 460 },
  hero: { position: 'absolute', top: 0, left: 0, right: 0, transformOrigin: 'top' },
  safe: { flex: 1 },
  content: { padding: space.lg, gap: space.md },
});
