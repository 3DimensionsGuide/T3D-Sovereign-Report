import { StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { LAMP_DARK, LAMP_LIT } from '@/components/LampArt';
import { lampGlass } from '@/lib/introTriad';
import { heroSize } from '@/lib/signalHero';
import type { LampState } from '@/lib/triadTypes';

interface Props {
  /** Today's signal, or null to open the lamp dark. */
  state: LampState | null;
  width: number;
  /** The small light it opens out of, in points from the top left of the screen. */
  from: { x: number; y: number; radius: number };
  /** How near it has come, how much of it shows, and how much of the housing round it. Each goes from 0 to 1. */
  stage: { readonly value: { near: number; lamp: number; room: number } };
}

/** Today's lamp opening out of a small round light: its glass first, then the housing, exactly where Today has them. */
export function LampOpening({ state, width, from, stage }: Props) {
  const picture = state ? LAMP_LIT[state] : LAMP_DARK.slow;
  const { y, radius } = lampGlass(state ?? 'slow', width);
  const { artHeight } = heroSize(width);
  const dx = from.x - width / 2;
  const dy = from.y - y;
  const small = from.radius / radius;
  const glass = useAnimatedStyle(() => {
    const { near, lamp } = stage.value;
    return { opacity: lamp, transform: [{ translateX: dx * (1 - near) }, { translateY: dy * (1 - near) }, { scale: Math.pow(small, 1 - near) }] };
  });
  const room = useAnimatedStyle(() => ({ opacity: stage.value.room }));
  return (
    <>
      <Animated.View style={[styles.glass, { left: width / 2 - radius, top: y - radius, width: radius * 2, height: radius * 2, borderRadius: radius }, glass]}>
        <Image source={picture} style={{ position: 'absolute', left: radius - width / 2, top: radius - y, width, height: artHeight }} contentFit="fill" />
      </Animated.View>
      <Animated.View style={[styles.room, { width, height: artHeight }, room]}>
        <Image source={picture} style={StyleSheet.absoluteFill} contentFit="fill" />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  glass: { position: 'absolute', overflow: 'hidden' },
  room: { position: 'absolute', left: 0, top: 0 },
});
