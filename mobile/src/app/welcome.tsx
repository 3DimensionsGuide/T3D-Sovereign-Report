import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { BirthDateField } from '@/components/BirthDateField';
import { router, type Href } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Screen } from '@/components/Screen';
import { FadeIn } from '@/components/FadeIn';
import { GoldButton } from '@/components/GoldButton';
import { LensLabel } from '@/components/Lens';
import { Image } from 'expo-image';
import { useIsFocused } from 'expo-router';
import { LogoLights } from '@/components/LogoLights';
import { useReduceMotion } from '@/lib/motion';
import { ChartRequestError, requestBirthPreview } from '@/lib/api';
import type { BirthPreview } from '@/lib/previewTypes';
import { labelStyle, colors, fonts, radius, space, guidance } from '@/theme/tokens';
import { curlyQuotes } from '@/lib/copyText';

import { AccentView } from '@/components/AccentView';
const pad = (n: number) => String(n).padStart(2, '0');
const toDateString = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** First screen: a taste of the reading from a birth date alone. Nothing is saved. */
export default function Welcome() {
  const reduceMotion = useReduceMotion();
  const focused = useIsFocused();
  const [today] = useState(() => new Date());
  const [birthDate, setBirthDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<BirthPreview | null>(null);

  async function onShow() {
    setError(null);
    if (!birthDate) return;
    const cutoff = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate());
    if (birthDate > cutoff) {
      setError('T3D is for people 13 and older, so we can’t create a profile for this birth date.');
      return;
    }
    setLoading(true);
    try {
      setPreview(await requestBirthPreview(toDateString(birthDate)));
    } catch (err) {
      setError(err instanceof ChartRequestError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function goOn() {
    if (!birthDate) return;
    router.push({ pathname: '/onboarding', params: { birthDate: toDateString(birthDate) } } as Href);
  }

  return (
    <Screen quietArt>
      <FadeIn>
        <View style={styles.hero}>
          <View
            style={styles.logo}
            accessible
            accessibilityRole="image"
            accessibilityLabel="The 3 Dimensions logo: T3D with three lights, red, amber and green"
          >
            <Image source={require('../../assets/images/logo-t3d-wordmark.png')} contentFit="contain" style={StyleSheet.absoluteFill} />
            <LogoLights reduce={reduceMotion} paused={!focused} />
          </View>
          <Text style={styles.eyebrow}>The 3 Dimensions</Text>
          <Text accessibilityRole="header" style={styles.title}>
            Your vehicle,{'\n'}your road,{'\n'}your timing.
          </Text>
          <Text style={styles.lede}>
            Start with your birth date and see a first piece of your reading. No sign-up, and we
            save nothing at this step.
          </Text>
        </View>
      </FadeIn>

      <FadeIn delay={120}>
        <View style={styles.pickerRow}>
          <BirthDateField value={birthDate} maximumDate={today} onChange={(v) => { setBirthDate(v); setPreview(null); setError(null); }} />
        </View>
        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>{'⚠  '}{error}</Text>
        ) : null}
        {!preview ? (
          <View style={styles.actions}>
            <GoldButton label="See my first look" onPress={onShow} loading={loading} disabled={!birthDate} />
          </View>
        ) : null}
      </FadeIn>

      {preview ? (
        <FadeIn>
          <View style={styles.results} accessibilityLiveRegion="polite">
            <AccentView style={[styles.card, { borderLeftColor: colors.road }]}>
              <LensLabel lens="road">The Road · Life Path {preview.lifePath.number}</LensLabel>
              <Text accessibilityRole="header" style={styles.cardTitle}>{preview.lifePath.name}</Text>
              <Text style={styles.body}>{curlyQuotes(preview.lifePath.direction)}</Text>
              <Text style={styles.body}>{curlyQuotes(preview.lifePath.plain)}</Text>
            </AccentView>

            <AccentView style={[styles.card, { borderLeftColor: colors.stoplight }]}>
              <LensLabel lens="stoplight">The Stoplight · Sun in {preview.sun.sign}</LensLabel>
              <Text accessibilityRole="header" style={styles.cardTitle}>{preview.sun.sign}, {preview.sun.element}</Text>
              <Text style={styles.body}>{curlyQuotes(preview.sun.orientation)}</Text>
              {preview.sun.cusp ? (
                <Text style={styles.note}>
                  Your birth date falls on the day the Sun changes sign, so your birth time and place
                  will confirm your Sun sign.
                </Text>
              ) : null}
            </AccentView>

            <AccentView style={[styles.card, { borderLeftColor: colors.vehicle }]}>
              {preview.vehicle ? (
                <>
                  <LensLabel lens="vehicle">The Vehicle · Sun in Gate {preview.vehicle.gate}</LensLabel>
                  <Text accessibilityRole="header" style={styles.cardTitle}>Gate {preview.vehicle.gate}, {preview.vehicle.name}</Text>
                  <Text style={styles.body}>{curlyQuotes(preview.vehicle.meaning)}</Text>
                  <Text style={styles.body}>This gate sits in your {preview.vehicle.center}. It is one piece of your design.</Text>
                  {preview.vehicle.cusp ? (
                    <Text style={styles.note}>
                      Your birth date falls on the day the Sun changes gates, so your birth time and place
                      will confirm this one.
                    </Text>
                  ) : null}
                  <Text style={styles.body}>Your full chart adds:</Text>
                </>
              ) : (
                <>
                  <LensLabel lens="vehicle">The Vehicle · waiting for your details</LensLabel>
                  <Text accessibilityRole="header" style={styles.cardTitle}>Your full chart adds</Text>
                </>
              )}
              {/* Each item lines up after its diamond, so a second line starts under the words, not the mark. */}
              {preview.locked.map((line) => (
                <View key={line} style={styles.bullet}>
                  <Text style={styles.bulletMark}>◇</Text>
                  <Text style={[styles.body, styles.bulletText]}>{line}</Text>
                </View>
              ))}
            </AccentView>

            <View style={styles.actions}>
              <GoldButton label="Create my full chart" onPress={goOn} />
            </View>
          </View>
        </FadeIn>
      ) : null}

      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Read our privacy policy"
        onPress={() => { void WebBrowser.openBrowserAsync('https://www.3dimensions.guide/privacy'); }}
        style={styles.linkRow}
      >
        <Text style={styles.link}>Read our privacy policy</Text>
      </Pressable>
      <Text style={styles.fine}>
        T3D is a reflection tool for self-understanding and entertainment. It does not predict
        events and is not medical, legal or financial advice. T3D is for people 13 and older.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bullet: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  bulletMark: { fontFamily: fonts.body, fontSize: 17, lineHeight: 26, color: colors.parchment },
  bulletText: { flex: 1 },
  hero: { gap: space.md, paddingTop: space.lg },
  // The logo is 694 by 506, so the box keeps that shape and the lettering is never squashed.
  logo: { width: 208, aspectRatio: 694 / 506, alignSelf: 'flex-start' },
  eyebrow: { fontFamily: fonts.displayRegular, fontVariant: ['lining-nums'], fontSize: 15, letterSpacing: 5.5, textTransform: 'uppercase', color: colors.gold },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 40, lineHeight: 48, color: colors.parchment },
  lede: { ...guidance },
  pickerRow: { marginTop: space.lg },
  actions: { marginTop: space.md },
  error: { fontFamily: fonts.body, fontSize: 15, color: colors.danger, marginTop: space.sm },
  results: { gap: space.md, marginTop: space.md },
  card: {
    backgroundColor: colors.charcoal, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.hairline,
    borderLeftWidth: 4, padding: space.lg, gap: 10,
  },
  cardEyebrow: { ...labelStyle },
  cardTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  note: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  linkRow: { minHeight: 48, justifyContent: 'center', marginTop: space.md },
  // A quiet text link, not gold: gold is kept for the actions that move the person forward.
  link: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchmentMuted, textDecorationLine: 'underline' },
  fine: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted, marginBottom: space.lg },
});
