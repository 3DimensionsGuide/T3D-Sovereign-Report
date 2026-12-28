import { useEffect } from 'react';
import { cancelAnimation, Easing, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

/**
 * A slow lean, a few degrees each way, so the dial looks like an object with depth. The two directions take different
 * times, so it never repeats exactly. Stops completely when `on` is false (Reduce Motion, or the screen is not showing).
 */
export function useTilt(on: boolean): { rx: SharedValue<number>; ry: SharedValue<number> } {
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);

  useEffect(() => {
    if (!on) {
      rx.value = withTiming(0, { duration: 300 });
      ry.value = withTiming(0, { duration: 300 });
      return undefined;
    }
    const slow = Easing.inOut(Easing.sin);
    rx.value = -3;
    ry.value = -6;
    rx.value = withRepeat(withTiming(3, { duration: 3700, easing: slow }), -1, true);
    ry.value = withRepeat(withTiming(6, { duration: 4900, easing: slow }), -1, true);
    return () => { cancelAnimation(rx); cancelAnimation(ry); };
  }, [on, rx, ry]);

  return { rx, ry };
}
