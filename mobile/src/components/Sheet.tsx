import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Modal, PanResponder, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarFade } from '@/components/BarFade';
import { Mark } from '@/components/Mark';
import { Pressable } from '@/components/Pressable';
import { DURATION, useReduceMotion } from '@/lib/motion';
import { closesSheet, isPullingDown } from '@/lib/sheetPull';
import { colors, fonts, radius, space, TOUCH } from '@/theme/tokens';

/** Closes the sheet with its slide, then runs `then`: opening another sheet or page before that would be refused. */
export type LeaveSheet = (then?: () => void) => void;

interface Props {
  visible: boolean;
  /** Called once the sheet has slid away. */
  onClose: () => void;
  /** Shows a Back button on the left. */
  onBack?: () => void;
  /** When this changes, the sheet starts again from the top. */
  page?: string | null;
  children: (leave: LeaveSheet) => ReactNode;
}

/**
 * The app's one bottom sheet. It closes four ways: pull it down by its handle, pull the words down past their top,
 * tap outside it, or press Close. VoiceOver's two-finger scrub closes it too.
 */
export function Sheet({ visible, ...rest }: Props) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={rest.onClose} statusBarTranslucent>
      {visible ? <SheetBody {...rest} /> : null}
    </Modal>
  );
}

function SheetBody({ onClose, onBack, page, children }: Omit<Props, 'visible'>) {
  const insets = useSafeAreaInsets();
  const { height: phone } = useWindowDimensions();
  const reduce = useReduceMotion();
  /** How far down the sheet sits. It starts below the phone's edge and comes up once its own height is known. */
  const [y] = useState(() => new Animated.Value(phone));
  const [fade] = useState(() => new Animated.Value(1));
  const [height, setHeight] = useState(phone);
  const [scrolled, setScrolled] = useState(false);
  const tall = useRef(0);
  const leaving = useRef(false);
  const scroller = useRef<ScrollView>(null);

  useEffect(() => {
    setScrolled(false);
    scroller.current?.scrollTo({ y: 0, animated: false });
  }, [page]);

  const arrive = (h: number) => {
    if (h === 0) return;
    const first = tall.current === 0;
    tall.current = h;
    setHeight(h);
    if (!first) return;
    if (reduce) {
      fade.setValue(0);
      y.setValue(0);
      Animated.timing(fade, { toValue: 1, duration: DURATION.open, useNativeDriver: true }).start();
      return;
    }
    y.setValue(h);
    Animated.timing(y, { toValue: 0, duration: DURATION.move, easing: Easing.bezier(0.22, 1, 0.36, 1), useNativeDriver: true }).start();
  };

  const leave = useCallback<LeaveSheet>((then) => {
    if (leaving.current) return;
    leaving.current = true;
    const out = reduce
      ? Animated.timing(fade, { toValue: 0, duration: DURATION.open, useNativeDriver: true })
      : Animated.timing(y, { toValue: tall.current || phone, duration: DURATION.open, easing: Easing.in(Easing.quad), useNativeDriver: true });
    out.start(() => {
      onClose();
      // The phone needs a moment to put this sheet away before it will show the next one.
      if (then) setTimeout(then, 120);
    });
  }, [fade, onClose, phone, reduce, y]);
  const leaveRef = useRef(leave);
  useEffect(() => { leaveRef.current = leave; }, [leave]);

  const pull = useMemo(() => {
    const settle = () => Animated.spring(y, { toValue: 0, stiffness: 260, damping: 28, mass: 1, useNativeDriver: true }).start();
    return PanResponder.create({
      // A tap still reaches the buttons in the bar. Only a movement downward takes hold of the sheet.
      onMoveShouldSetPanResponderCapture: (_e, g) => !leaving.current && isPullingDown(g.dx, g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_e, g) => { if (!leaving.current) y.setValue(Math.max(0, g.dy)); },
      onPanResponderRelease: (_e, g) => {
        if (closesSheet(g.dy, g.vy, tall.current)) leaveRef.current();
        else settle();
      },
      onPanResponderTerminate: settle,
    });
  }, [y]);

  const dim = y.interpolate({ inputRange: [0, Math.max(height, 1)], outputRange: [1, 0], extrapolate: 'clamp' });

  return (
    <Animated.View style={[styles.overlay, { opacity: fade }]}>
      <Animated.View style={[styles.backdrop, { opacity: dim }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" style={styles.fill} onPress={() => leave()} />
      </Animated.View>
      <Animated.View
        accessibilityViewIsModal
        onAccessibilityEscape={() => leave()}
        onLayout={(e) => arrive(e.nativeEvent.layout.height)}
        style={[styles.sheet, { transform: [{ translateY: y }] }]}
      >
        <View {...pull.panHandlers} style={styles.top}>
          <View style={styles.handle} />
          <View style={styles.bar}>
            {onBack ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={styles.button}>
                <Mark name="back" style={styles.buttonText} />
                <Text style={styles.buttonText}>Back</Text>
              </Pressable>
            ) : <View />}
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => leave()} style={[styles.button, styles.close]}>
              <Text style={styles.buttonText}>Close</Text>
              <Mark name="close" style={styles.buttonText} />
            </Pressable>
          </View>
          {scrolled ? <BarFade color={colors.surface} height={20} /> : null}
        </View>
        <ScrollView
          ref={scroller}
          // The words run to the very bottom of the phone, with room to scroll the last line clear of it.
          contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, space.md) + space.lg }]}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 4)}
          // Already at the top and still pulling: the reader wants the sheet gone.
          onScrollEndDrag={(e) => { if (e.nativeEvent.contentOffset.y < -64) leave(); }}
        >
          {children(leave)}
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' },
  fill: { flex: 1 },
  sheet: {
    maxHeight: '88%', backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
  },
  top: { paddingTop: space.sm, zIndex: 1 },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: 'rgba(245,245,243,0.34)' },
  bar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.lg },
  button: { minHeight: TOUCH - 4, minWidth: 80, flexDirection: 'row', alignItems: 'center', gap: 7 },
  close: { justifyContent: 'flex-end' },
  buttonText: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 21, color: colors.parchmentMuted },
  content: { paddingHorizontal: space.lg, gap: space.md },
});
