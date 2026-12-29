import { toast } from '@/lib/toast';
import { Mark } from '@/components/Mark';
import { select } from '@/lib/haptics';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { Field } from '@/components/Field';
import { GoldButton } from '@/components/GoldButton';
import { FeelMark, LensLabel, SignalMarker } from '@/components/Lens';
import { BreathRing } from '@/components/practice/BreathRing';
import { ResultLamp } from '@/components/practice/ResultLamp';
import { COLOR, SHAPE, WORD } from '@/components/SignalLamp';
import type { CameFrom } from '@/lib/decideLink';
import { lampForChoice, VERDICT_LAMP, verdictFor, waitReason } from '@/lib/practiceLamps';
import type { LightChoice, PracticeData } from '@/lib/practiceTypes';
import type { Decide } from '@/lib/useDecide';
import { localDateString } from '@/lib/useTimeline';
import { addDays, usePracticeStore } from '@/store/usePracticeStore';
import { labelStyle, colors, fonts, radius, space, themes } from '@/theme/tokens';

const T = themes.practice;

const LIGHT_WORD: Record<LightChoice, string> = { green: 'Green', yellow: 'Yellow', red: 'Red' };

/** The server sends "THE VEHICLE". Labels in the app are not in capitals. */
const lensTitle = (t: string): string => t.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase());

export function DecideFlow({ data, flow, from = null, onSaved }: {
  data: PracticeData;
  flow: Decide;
  /** The Timeline transit someone came from. Shown at the Stoplight check as information; it never picks the answer. */
  from?: CameFrom | null;
  onSaved: () => void;
}) {
  const addDecision = usePracticeStore((s) => s.addDecision);
  const { text, setText, stepIndex, answers, steps, today } = flow;
  const done = stepIndex >= steps.length;
  const { goTo, reset } = flow;

  if (stepIndex === -1) {
    return (
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>What are you deciding?</Text>
        <Text style={styles.body}>{data.decide.intro}</Text>
        <Text style={styles.pace}>{data.decide.pace}</Text>
        <Field
          label="The decision"
          value={text}
          onChangeText={setText}
          placeholder="e.g. Take the new client"
          maxLength={140}
          returnKeyType="done"
        />
        <GoldButton label="Start the checks" disabled={text.trim().length < 3} onPress={() => goTo(0)} />
        <Text style={styles.hint}>{text.trim().length < 3 ? 'Write your decision above to begin. ' : ''}It stays on this phone.</Text>
      </View>
    );
  }

  if (done) {
    const verdict = verdictFor(answers.vehicle ?? '', answers.road ?? '', answers.stoplight ?? '');
    const v = data.decide.verdicts[verdict];
    const hold = verdict === 'wait' || verdict === 'reconsider';
    const revisit = hold && data.decide.revisitDays > 0 ? addDays(localDateString(), data.decide.revisitDays) : null;
    return (
      <View style={styles.card}>
        <Text style={styles.decisionText}>{text.trim()}</Text>
        {/* The three lit lamps are right above, so the answer they add up to comes first. */}
        <ResultLamp
          state={VERDICT_LAMP[verdict]}
          title={v.title}
          text={verdict === 'wait' ? data.decide.waitText?.[waitReason(answers.vehicle ?? '', answers.stoplight ?? '')] ?? v.text : v.text}
          extra={revisit ? `Suggested time to look again: ${revisit}.` : null}
        />
        <GoldButton
          label="Save to my log"
          onPress={() => {
            addDecision({
              text: text.trim(),
              vehicle: answers.vehicle ?? '',
              road: answers.road ?? '',
              light: answers.stoplight ?? '',
              verdict,
              revisitOn: revisit,
            });
            reset();
            onSaved();
            toast.success('Saved to your log');
          }}
        />
        <Text style={styles.eyebrow}>Your three checks</Text>
        {steps.map((s) => (
          <View key={s.key} style={styles.recap}>
            <LensLabel lens={s.key}>{lensTitle(s.system)}</LensLabel>
            <Text style={styles.body}>{s.choices.find((c) => c.id === answers[s.key])?.label ?? ''}</Text>
          </View>
        ))}
        <GoldButton label="Start over" variant="ghost" onPress={reset} />
      </View>
    );
  }

  const step = steps[stepIndex];
  return (
    <View style={styles.card}>
      <Text style={styles.progress}>{`Check ${stepIndex + 1} of ${steps.length}`}</Text>
      <LensLabel lens={step.key}>{lensTitle(step.system)}</LensLabel>
      <Text accessibilityRole="header" style={styles.title}>{step.title}</Text>
      <Text style={styles.decisionText}>{text.trim()}</Text>
      <Text style={styles.prompt}>{step.prompt}</Text>
      {step.key === 'stoplight' && today ? (
        <View style={styles.today} accessible accessibilityLabel={`Today’s Stoplight: ${LIGHT_WORD[today.choice]}. ${today.reason}`}>
          <View style={styles.todayRow}>
            <SignalMarker kind={SHAPE[lampForChoice('stoplight', today.choice)!]} size={18} color={COLOR[lampForChoice('stoplight', today.choice)!]} />
            <Text style={styles.todayTitle}>{`Today’s Stoplight: ${LIGHT_WORD[today.choice]}`}</Text>
          </View>
          <Text style={styles.body}>{today.reason}</Text>
          <Text style={styles.todayHint}>Picked for you from today’s sky. Change it if this decision is for another day.</Text>
        </View>
      ) : null}
      {step.key === 'stoplight' && from ? (
        <View style={styles.today} accessible accessibilityLabel={`${from.title}. ${from.line}`}>
          <View style={styles.todayRow}>
            <FeelMark kind={from.kind} size={18} />
            <Text style={[styles.todayTitle, styles.fromTitle]}>{from.title}</Text>
          </View>
          <Text style={styles.body}>{from.line}</Text>
        </View>
      ) : null}
      <Text style={styles.body}>{step.instruction}</Text>
      {step.key === 'vehicle' && /sacral/i.test(data.authority ?? '') ? <BreathRing /> : null}
      <Text style={styles.signal}>{step.signal}</Text>
      <View style={styles.choices}>
        {step.choices.map((c) => {
          const selected = answers[step.key] === c.id;
          return (
            <Pressable
              key={c.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={c.label}
              onPress={() => {
                select();
                flow.answer(step.key, c.id);
              }}
              style={[styles.choice, selected && { backgroundColor: colors.picked }]}
            >
              <Mark name={selected ? 'on' : 'off'} style={styles.choiceMark} />
              <Text style={styles.choiceText}>{c.label}</Text>
              {lampForChoice(step.key, c.id) ? (
                <View style={styles.choiceLamp}>
                  <SignalMarker kind={SHAPE[lampForChoice(step.key, c.id)!]} size={16} color={COLOR[lampForChoice(step.key, c.id)!]} />
                  <Text style={styles.choiceLampText}>{WORD[lampForChoice(step.key, c.id)!]}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <GoldButton
        label={stepIndex === steps.length - 1 ? 'See my result' : 'Next check'}
        disabled={!answers[step.key]}
        onPress={() => goTo(stepIndex + 1)}
      />
      <GoldButton label={stepIndex === 0 ? 'Back' : 'Previous check'} variant="ghost" onPress={() => goTo(stepIndex - 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: T.surface, borderRadius: radius.lg, padding: space.lg, gap: 14 },
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  progress: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.parchmentMuted },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  pace: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 24, color: colors.parchmentMuted },
  decisionText: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 26, color: colors.parchment, padding: space.md, borderRadius: radius.md, backgroundColor: T.raised },
  prompt: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 28, color: colors.parchment },
  hint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted, textAlign: 'center', marginTop: -6 },
  signal: { fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: colors.parchmentMuted },
  choices: { gap: 8 },
  choice: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md, backgroundColor: T.raised },
  choiceMark: { fontSize: 17, color: colors.parchment },
  choiceLamp: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  choiceLampText: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.parchmentMuted },
  choiceText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: colors.parchment },
  recap: { gap: 4, paddingTop: space.md, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: T.rule },
  today: { gap: 6, padding: space.md, borderRadius: radius.md, backgroundColor: T.raised },
  todayRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  todayTitle: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 23, color: colors.parchment },
  /** Smaller than today's signal, which is the one that counts. */
  fromTitle: { flex: 1, fontSize: 15, lineHeight: 21 },
  todayHint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
  recapLabel: { ...labelStyle },
});
