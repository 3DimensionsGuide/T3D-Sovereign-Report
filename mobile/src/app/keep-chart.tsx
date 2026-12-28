import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ErrorLine } from '@/components/ErrorLine';
import { FadeIn } from '@/components/FadeIn';
import { Field } from '@/components/Field';
import { GoldButton } from '@/components/GoldButton';
import { Screen } from '@/components/Screen';
import { attachEmail, ChartRequestError, confirmOptInCode, requestOptInCode } from '@/lib/api';
import { warn } from '@/lib/haptics';
import { toast } from '@/lib/toast';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, fonts, guidance, space } from '@/theme/tokens';

const NOT_SENT = 'We could not send the code just now. Tap “Send a new code” to try again.';
const messageOf = (e: unknown) => (e instanceof ChartRequestError ? e.message : 'Something went wrong. Please try again.');

/**
 * Giving an email address, whenever the person chooses to: from the card in My Chart or after sharing. It used to
 * interrupt the first launch right after the reveal. The chart is already saved on the phone, so leaving loses nothing.
 */
export default function KeepChart() {
  const chart = useT3DStore((s) => s.chart);
  const profile = useT3DStore((s) => s.profile);
  // Someone who edits their details with emails still unconfirmed arrives here with a code already on its way.
  const { code: sent } = useLocalSearchParams<{ code?: string }>();
  const [email, setEmail] = useState(profile?.email ?? '');
  const [optIn, setOptIn] = useState(profile?.emailOptIn ?? false);
  const [coding, setCoding] = useState(!!sent && !!profile?.email);
  const [notice, setNotice] = useState<string | null>(sent === 'failed' ? NOT_SENT : null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);

  if (!chart || !profile) return <Redirect href="/onboarding" />;
  const leadId = chart.leadId;

  function fail(text: string) { warn(); setError(text); setShake((n) => n + 1); }
  function leave() { if (router.canGoBack()) router.back(); else router.replace('/today'); }

  async function attempt(work: () => Promise<void>) {
    setError(null);
    setBusy(true);
    try { await work(); } catch (e) { fail(messageOf(e)); } finally { setBusy(false); }
  }

  const onSave = () => {
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) { fail('Please enter a valid email address.'); return; }
    void attempt(async () => {
      const { optInCode } = await attachEmail(address, optIn);
      // Kept on the saved profile, so a later recalculation finds this record instead of starting a second one.
      const store = useT3DStore.getState();
      if (store.profile && store.chart) store.setChart({ ...store.profile, email: address.toLowerCase(), emailOptIn: optIn }, store.chart);
      if (optIn && (optInCode === 'sent' || optInCode === 'failed')) {
        setNotice(optInCode === 'failed' ? NOT_SENT : null);
        setCoding(true);
        return;
      }
      toast.success('Email saved');
      leave();
    });
  };
  const onConfirm = () => void attempt(async () => {
    await confirmOptInCode(leadId, email.trim(), code.trim());
    toast.success('Email confirmed');
    leave();
  });
  const onResend = () => void attempt(async () => {
    await requestOptInCode(leadId, email.trim());
    toast.success('New code sent');
    setNotice('A new code is on its way. It can take a minute to arrive.');
  });

  return (
    <Screen room="observatory" quietArt>
      <FadeIn key={coding ? 'code' : 'email'}>
        <View style={styles.head}>
          <Text accessibilityRole="header" style={styles.title}>{coding ? 'Check your email' : 'Keep your chart'}</Text>
          <Text style={styles.lede}>
            {coding
              ? `We sent a 6-digit code to ${email.trim()}. Type it below to confirm you want occasional T3D insights.`
              : 'Your chart is already saved on this phone. An email address is how you get it back if you change phones. We never sell it.'}
          </Text>
        </View>
      </FadeIn>
      {coding ? (
        <>
          <Field shakeSignal={shake} label="6-digit code" value={code} onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad" maxLength={6} autoComplete="one-time-code" textContentType="oneTimeCode"
            error={error ?? undefined} placeholder="123456" why={notice ?? 'The code works for 15 minutes.'} />
          <View style={styles.actions}>
            <GoldButton label="Confirm" onPress={onConfirm} loading={busy} disabled={code.length !== 6} />
            <GoldButton label="Send a new code" variant="ghost" onPress={onResend} disabled={busy} />
            <GoldButton label="Skip for now" variant="ghost" onPress={leave} disabled={busy} />
          </View>
        </>
      ) : (
        <>
          <Field shakeSignal={shake} label="Email" value={email} onChangeText={(t) => { setEmail(t); setError(null); }}
            autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Email me occasional T3D insights (optional)</Text>
            <Switch value={optIn} onValueChange={setOptIn} trackColor={{ false: colors.switchOff, true: colors.gold }} ios_backgroundColor={colors.switchOff}
              accessibilityLabel="Email me occasional T3D insights" />
          </View>
          {optIn ? <Text style={styles.hint}>We will email a 6-digit code to confirm it is really you.</Text> : null}
          <View style={styles.actions}>
            {error ? <ErrorLine text={error} signal={shake} /> : null}
            <GoldButton label="Save my email" onPress={onSave} loading={busy} />
            <GoldButton label="Not now" variant="ghost" onPress={leave} disabled={busy} />
          </View>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.sm, paddingTop: space.lg, paddingBottom: space.sm },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 32, lineHeight: 40, color: colors.parchment },
  lede: { ...guidance },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  rowLabel: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment },
  hint: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  actions: { gap: space.md, marginTop: space.sm },
});
