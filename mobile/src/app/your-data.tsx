import { useState } from 'react';
import { Alert, Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { router, type Href } from 'expo-router';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackupCard } from '@/components/BackupCard';
import { GoldButton } from '@/components/GoldButton';
import { feedbackUrl, FEEDBACK_EMAIL } from '@/lib/feedback';
import { ChartRequestError, requestDeleteMyData } from '@/lib/api';
import { clearSessionToken } from '@/lib/session';
import { clearReminder } from '@/lib/reminder';
import { clearAllCached } from '@/lib/persistentCache';
import { crashReportingOn, sendTestCrashReport } from '@/lib/sentry';
import { useCoachStore } from '@/store/useCoachStore';
import { usePartnerStore } from '@/store/usePartnerStore';
import { useDayLogStore } from '@/store/useDayLogStore';
import { usePracticeStore } from '@/store/usePracticeStore';
import { useJourneyStore } from '@/store/useJourneyStore';
import { useT3DStore } from '@/store/useT3DStore';
import { useMeetTriadStore } from '@/store/useMeetTriadStore';
import { OTHER_PERSON_DETAILS_ABOUT } from '@/lib/privacyCopy';
import { labelStyle, colors, fonts, radius, space, TOUCH } from '@/theme/tokens';

import { AccentView } from '@/components/AccentView';
interface Section {
  glyph: string;
  accent: string;
  title: string;
  paragraphs: string[];
}

const SECTIONS: Section[] = [
  {
    glyph: '◌',
    accent: colors.parchmentMuted,
    title: 'A reflection tool',
    paragraphs: [
      'T3D is for self-understanding and entertainment. Astrology, Human Design and numerology are interpretive traditions. They do not predict events, and they are not medical, psychological, legal or financial advice.',
      'If something here touches a health, money or legal decision, please talk with a qualified professional. T3D is for people 13 and older.',
    ],
  },
  {
    glyph: '●',
    accent: colors.parchmentMuted,
    title: 'Where your information lives',
    paragraphs: [
      'On our server: your name, email, birth date, time and place, and your calculated chart, so your readings load each time.',
      'On this phone only: your decision log, your 7-day check-ins and your daily "How did today land?" answers. We never receive these.',
      OTHER_PERSON_DETAILS_ABOUT,
    ],
  },
];

export default function YourData() {
  const chart = useT3DStore((s) => s.chart);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function deleteEverything() {
    setError(null);
    setBusy(true);
    try {
      if (chart?.leadId) {
        await requestDeleteMyData();
      }
      // Only clear the phone after the server confirmed, so a failed attempt can be retried.
      // The session token goes too, including when there was no server record to delete.
      await clearSessionToken();
      useT3DStore.getState().reset();
      usePartnerStore.getState().clearPartner();
      usePracticeStore.getState().clearAll();
      useJourneyStore.getState().clearAll();
      useDayLogStore.getState().clearAll();
      useMeetTriadStore.getState().clearAll();
      useCoachStore.getState().replay();
      await clearAllCached();
      await clearReminder();
      router.replace('/onboarding' as Href);
    } catch (err) {
      setError(err instanceof ChartRequestError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert(
      'Delete all your data?',
      'This removes your details and chart from our server, and clears everything saved on this phone: your decision log, check-ins, daily answers, progress and the people you added. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete everything', style: 'destructive', onPress: () => { void deleteEverything(); } },
      ],
    );
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </Pressable>
          <Text style={styles.eyebrow}>About T3D</Text>
          <Text accessibilityRole="header" style={styles.title}>About and your data</Text>

          {SECTIONS.map((s) => (
            <AccentView key={s.title} style={[styles.card, { borderLeftColor: s.accent }]}>
              <Text style={[styles.cardEyebrow, { color: s.accent }]}>{s.glyph}</Text>
              <Text accessibilityRole="header" style={styles.cardTitle}>{s.title}</Text>
              {s.paragraphs.map((p) => (
                <Text key={p} style={styles.body}>{p}</Text>
              ))}
            </AccentView>
          ))}

          <GoldButton
            label="Read the privacy policy"
            variant="ghost"
            onPress={() => { void WebBrowser.openBrowserAsync('https://www.3dimensions.guide/privacy'); }}
          />

          <GoldButton
            label="Send feedback"
            variant="ghost"
            onPress={() => {
              const url = feedbackUrl(Constants.expoConfig?.version ?? '1.0.0', `${Platform.OS} ${String(Platform.Version)}`);
              Linking.openURL(url).catch(() => {
                Alert.alert('Could not open Mail', `Email ${FEEDBACK_EMAIL} and tell us what you noticed.`);
              });
            }}
          />

          <GoldButton
            label="Show the first-day hints again"
            variant="ghost"
            onPress={() => {
              router.navigate('/today' as Href);
              useCoachStore.getState().replay();
              useJourneyStore.getState().clearAll();
            }}
          />
          <GoldButton
            label="Preview the welcome screen"
            variant="ghost"
            onPress={() => router.push('/welcome' as Href)}
          />
          <Text style={styles.body}>
            The welcome screen is what a new person sees first. Tap the arrow at the top to come back.
            Choosing a birth city there sets a new chart in place of yours, so stop before that unless you want to start over.
          </Text>

          <BackupCard />

          {__DEV__ && crashReportingOn ? (
            <GoldButton label="Send a test crash report" variant="ghost" onPress={sendTestCrashReport} />
          ) : null}

          <AccentView style={[styles.card, { borderLeftColor: colors.danger }]}>
            <Text style={[styles.cardEyebrow, { color: colors.danger }]}>✕</Text>
            <Text accessibilityRole="header" style={styles.cardTitle}>Delete my data</Text>
            <Text style={styles.body}>
              Removes your details and chart from our server and clears your decision log, check-ins
              and saved person from this phone. Payment records, if you bought a report, are kept
              without your personal details. Payment and email providers keep their own records.
            </Text>
            {error ? (
              <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete my data"
              accessibilityState={{ disabled: busy, busy }}
              disabled={busy}
              onPress={confirmDelete}
              style={[styles.deleteButton, busy && styles.deleteBusy]}
            >
              <Text style={styles.deleteText}>{busy ? 'Deleting…' : 'Delete my data'}</Text>
            </Pressable>
          </AccentView>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.obsidian },
  safe: { flex: 1 },
  content: { paddingHorizontal: space.lg, paddingBottom: space.xxl, gap: space.md },
  back: { minHeight: TOUCH - 4, justifyContent: 'center', alignSelf: 'flex-start' },
  backText: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.3, color: colors.parchmentMuted },
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 32, lineHeight: 40, color: colors.parchment },
  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderLeftWidth: 4, padding: space.lg, gap: 10,
  },
  cardEyebrow: { fontFamily: fonts.bodyBold, fontSize: 20 },
  cardTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  error: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.danger },
  deleteButton: {
    minHeight: TOUCH, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.danger,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg, marginTop: space.sm,
  },
  deleteBusy: { opacity: 0.5 },
  deleteText: { fontFamily: fonts.bodyBold, fontSize: 15, letterSpacing: 0.3, color: colors.danger },
});
