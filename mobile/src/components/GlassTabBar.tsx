import { useEffect, useId, useState, type ComponentProps } from 'react';
import { Keyboard, Platform, StyleSheet, Text, View } from 'react-native';
import { GlassView, isGlassEffectAPIAvailable } from 'expo-glass-effect';
import type { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Pressable } from '@/components/Pressable';
import { TAB_BAR, tabBarBottom } from '@/lib/tabBar';
import { colors, fonts } from '@/theme/tokens';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const IOS = Platform.OS === 'ios';
/** How far above the bar the page starts to fade. */
const FADE_ABOVE = 20;

/** Apple's own glass where the phone has it; anywhere else, or if the check fails, the drawn version. */
function hasGlass(): boolean {
  try {
    return IOS && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
}

/**
 * The tab bar as one floating piece of glass. The page fades out beneath it, so words never fight with the tab
 * names. The chosen tab is a soft white pill with a filled icon and bold ivory text: gold is kept for the main
 * button on the page.
 */
export function GlassTabBar({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const id = `tabfade${useId().replace(/\W/g, '')}`;
  const [glass] = useState(hasGlass);
  const [typing, setTyping] = useState(false);

  // Android moves everything up with the keyboard, which would leave the bar sitting on top of the text field.
  useEffect(() => {
    if (IOS) return;
    const show = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => { show.remove(); hide.remove(); };
  }, []);
  if (typing) return null;

  const bottom = tabBarBottom(insets.bottom, IOS);
  const height = bottom + TAB_BAR.height + FADE_ABOVE;
  const tabs = (
    <View style={styles.row} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const { options } = descriptors[route.key];
        const title = options.title ?? route.name;
        const color = focused ? colors.parchment : colors.parchmentMuted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={title}
            onPress={() => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
            }}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            style={[styles.tab, focused && styles.tabOn]}
          >
            {options.tabBarIcon?.({ focused, color, size: 24 })}
            <Text allowFontScaling={false} numberOfLines={1} style={[styles.label, focused && styles.labelOn]}>{title}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { height }]}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.obsidian} stopOpacity={0} />
              <Stop offset={FADE_ABOVE / height} stopColor={colors.obsidian} stopOpacity={0.92} />
              <Stop offset={(FADE_ABOVE + TAB_BAR.height / 2) / height} stopColor={colors.obsidian} stopOpacity={1} />
              <Stop offset="1" stopColor={colors.obsidian} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
      </View>
      <View style={[styles.float, { bottom }]}>
        {glass ? (
          <GlassView glassEffectStyle="regular" colorScheme="dark" tintColor="rgba(34,34,41,0.62)" style={styles.bar}>{tabs}</GlassView>
        ) : (
          <View style={[styles.bar, styles.drawn]}>{tabs}</View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  float: {
    position: 'absolute', left: TAB_BAR.side, right: TAB_BAR.side, height: TAB_BAR.height,
    borderRadius: TAB_BAR.height / 2,
    shadowColor: '#000000', shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 10 },
  },
  bar: { flex: 1, borderRadius: TAB_BAR.height / 2, overflow: 'hidden' },
  // Without Apple's glass: a dark see-through bar with a fine light along its top edge.
  drawn: { backgroundColor: 'rgba(38,38,43,0.96)', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 },
  tab: { flex: 1, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabOn: { backgroundColor: colors.picked },
  label: { fontFamily: fonts.bodyMedium, fontSize: 12, lineHeight: 15, color: colors.parchmentMuted },
  labelOn: { fontFamily: fonts.bodyBold, color: colors.parchment },
});
