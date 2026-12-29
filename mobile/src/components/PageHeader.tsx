import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, type Href } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { Pressable } from '@/components/Pressable';
import { tap } from '@/lib/haptics';
import { colors, fonts, guidance, HEADING, space } from '@/theme/tokens';

/** The one Back button: round, drawn, and the same size and shade as the Share button on Today and My Chart. */
export function BackButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back"
      // A page opened straight from a link has nothing behind it, so Back goes to Today.
      onPress={() => { tap(); if (router.canGoBack()) router.back(); else router.replace('/today' as Href); }}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
    >
      <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
        <Path d="M12.5 3.5L6 10L12.5 16.5" stroke={colors.parchment} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

/** The top of every page that opens over the tabs: Back, one large title, and a line saying what the page is. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <View style={styles.header}>
      <BackButton />
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={styles.title}>{title}</Text>
      {children ? <Text style={guidance}>{children}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.sm, paddingBottom: space.sm },
  // Pulled out a little, so the arrow and not the circle's edge sits near the page margin.
  back: {
    width: 48, height: 48, borderRadius: 24, marginLeft: -6, marginTop: -space.sm, marginBottom: space.sm, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(60,64,72,0.5)',
  },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: HEADING.page, lineHeight: 40, color: colors.parchment },
});
