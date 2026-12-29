import { useState } from 'react';
import { Mark } from '@/components/Mark';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { Field } from '@/components/Field';
import { GoldButton } from '@/components/GoldButton';
import { SignalMarker } from '@/components/Lens';
import { COLOR, SHAPE } from '@/components/SignalLamp';
import { LAMP_WORD, VERDICT_LAMP } from '@/lib/practiceLamps';
import type { PracticeData, VerdictKey } from '@/lib/practiceTypes';
import { localDateString } from '@/lib/useTimeline';
import { splitRecentDecisions } from '@/lib/decisionRecent';
import { animateLayout } from '@/lib/motion';
import { usePracticeStore, type Decision, type Followed, type Outcome } from '@/store/usePracticeStore';
import { labelStyle, colors, fonts, radius, space, themes, TOUCH } from '@/theme/tokens';

const T = themes.practice;

const OUTCOMES: Array<{ id: Outcome; label: string }> = [
  { id: 'good', label: 'Feels right' },
  { id: 'mixed', label: 'Mixed' },
  { id: 'regret', label: 'Feels wrong' },
];

const FOLLOWED: Array<{ id: Followed; label: string }> = [
  { id: 'followed', label: 'I followed my checks' },
  { id: 'other', label: 'I went another way' },
];

/** A plain YYYY-MM-DD day, read as a local date so it does not slip a day in the Americas. */
function formatDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  if (!y || !m || !d) return day;
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function Pick<T extends string>({ options, value, onChange }: {
  options: Array<{ id: T; label: string }>; value: T | null; onChange: (v: T) => void;
}) {
  return (
    <View style={styles.pickRow}>
      {options.map((o) => {
        const selected = value === o.id;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.id)}
            style={[styles.pick, selected && { backgroundColor: colors.picked }]}
          >
            <Mark name={selected ? 'on' : 'off'} style={styles.pickText} />
            <Text style={[styles.pickText, styles.pickWords]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Closer({ decision }: { decision: Decision }) {
  const closeDecision = usePracticeStore((s) => s.closeDecision);
  const [followed, setFollowed] = useState<Followed | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [note, setNote] = useState('');
  return (
    <View style={styles.closer}>
      <Text style={styles.closerLabel}>What happened?</Text>
      <Pick options={FOLLOWED} value={followed} onChange={setFollowed} />
      <Text style={styles.closerLabel}>How does it feel now?</Text>
      <Pick options={OUTCOMES} value={outcome} onChange={setOutcome} />
      <Field label="A note (optional)" value={note} onChangeText={setNote} maxLength={200} returnKeyType="done" />
      <GoldButton
        label="Close this decision"
        disabled={!followed || !outcome}
        onPress={() => followed && outcome && closeDecision(decision.id, followed, outcome, note.trim())}
      />
    </View>
  );
}

function DecisionCard({ decision, verdicts }: { decision: Decision; verdicts: PracticeData['decide']['verdicts'] }) {
  const removeDecision = usePracticeStore((s) => s.removeDecision);
  const [closing, setClosing] = useState(false);
  const today = localDateString();
  const due = !decision.closed && decision.revisitOn !== null && decision.revisitOn <= today;
  const verdict = verdicts[decision.verdict as VerdictKey];

  return (
    <View style={[styles.card, due && { backgroundColor: T.raised }]}>
      <View style={styles.cardTop}>
        <Text style={styles.date}>{formatDate(decision.createdAt)}</Text>
        <Text style={styles.status}>{decision.closed ? 'Closed' : due ? 'Time to look again' : ''}</Text>
      </View>
      <Text style={styles.decisionText}>{decision.text}</Text>
      {VERDICT_LAMP[decision.verdict as VerdictKey] ? (
        <View style={styles.lampLine} accessible accessibilityLabel={`${LAMP_WORD[VERDICT_LAMP[decision.verdict as VerdictKey]]}. ${verdict?.title ?? ''}`}>
          <SignalMarker kind={SHAPE[VERDICT_LAMP[decision.verdict as VerdictKey]]} size={16} color={COLOR[VERDICT_LAMP[decision.verdict as VerdictKey]]} />
          <Text style={styles.lampWord}>{LAMP_WORD[VERDICT_LAMP[decision.verdict as VerdictKey]]}</Text>
          <Text style={[styles.small, { flex: 1 }]}>{verdict?.title}</Text>
        </View>
      ) : null}
      {!decision.closed && decision.revisitOn ? (
        <Text style={styles.small}>Look again on {formatDay(decision.revisitOn)}</Text>
      ) : null}
      {decision.closed ? (
        <Text style={styles.small}>
          {FOLLOWED.find((f) => f.id === decision.followed)?.label} · {OUTCOMES.find((o) => o.id === decision.outcome)?.label}
          {decision.note ? `\n${decision.note}` : ''}
        </Text>
      ) : closing ? (
        <Closer decision={decision} />
      ) : (
        <GoldButton label="How did it go?" variant="ghost" onPress={() => setClosing(true)} />
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete this decision"
        onPress={() =>
          Alert.alert('Delete this decision?', 'It will be removed from your log on this phone.', [
            { text: 'Keep it', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => removeDecision(decision.id) },
          ])
        }
        style={styles.delete}
      >
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
    </View>
  );
}

function Pattern({ decisions }: { decisions: Decision[] }) {
  const closed = decisions.filter((d) => d.closed && d.followed && d.outcome);
  if (closed.length < 3) return null;
  const rate = (f: Followed): string | null => {
    const set = closed.filter((d) => d.followed === f);
    if (set.length === 0) return null;
    return `${set.filter((d) => d.outcome === 'good').length} of ${set.length} felt right`;
  };
  const followedRate = rate('followed');
  const otherRate = rate('other');
  return (
    <View style={styles.pattern}>
      <Text style={styles.closerLabel}>Your pattern so far</Text>
      {followedRate ? <Text style={styles.body}>When you followed your checks: {followedRate}.</Text> : null}
      {otherRate ? <Text style={styles.body}>When you went another way: {otherRate}.</Text> : null}
      <Text style={styles.small}>Counts only, from your own entries. A small sample says little, so keep logging.</Text>
    </View>
  );
}

export function DecisionLog({ data, onDecide }: { data: PracticeData; onDecide: () => void }) {
  const decisions = usePracticeStore((s) => s.decisions);
  const [showOlder, setShowOlder] = useState(false);
  if (decisions.length === 0) {
    return (
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>No decisions yet</Text>
        <Text style={styles.body}>
          Run a decision through your {data.authorityLabel}, then come back later and note how it went. Over time the log shows
          how often your own signal served you.
        </Text>
        <GoldButton label="Make a decision" onPress={onDecide} />
      </View>
    );
  }
  return (
    <View style={{ gap: space.md }}>
      <Pattern decisions={decisions} />
      {(() => {
        const { recent, older } = splitRecentDecisions(decisions, Date.now());
        return (
          <>
            {recent.length === 0 ? <Text style={styles.small}>Nothing new this week.</Text> : null}
            {recent.map((d) => <DecisionCard key={d.id} decision={d} verdicts={data.decide.verdicts} />)}
            {older.length > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: showOlder }}
                accessibilityLabel={showOlder ? 'Show fewer decisions' : `Show ${older.length} older ${older.length === 1 ? 'decision' : 'decisions'}`}
                onPress={() => { animateLayout(); setShowOlder((v) => !v); }}
                style={({ pressed }) => [styles.showMore, pressed && { opacity: 0.8 }]}
              >
                <Text style={styles.showMoreText}>{showOlder ? 'Show less' : `Show ${older.length} older ${older.length === 1 ? 'decision' : 'decisions'}`}</Text>
              </Pressable>
            ) : null}
            {showOlder ? older.map((d) => <DecisionCard key={d.id} decision={d} verdicts={data.decide.verdicts} />) : null}
          </>
        );
      })()}
    </View>
  );
}

const styles = StyleSheet.create({
  showMore: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  showMoreText: { fontFamily: fonts.bodyBold, fontSize: 17, color: colors.parchment },
  card: { backgroundColor: T.surface, borderRadius: radius.lg, padding: space.lg, gap: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.parchmentMuted },
  status: { ...labelStyle, color: colors.parchmentMuted },
  title: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 27, color: colors.parchment },
  decisionText: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 25, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  small: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  lampLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lampWord: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.parchment },
  closer: { gap: 12 },
  closerLabel: { ...labelStyle, color: colors.parchmentMuted },
  pickRow: { gap: 8 },
  pick: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: T.raised },
  pickWords: { flexShrink: 1 },
  pickText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  delete: { minHeight: TOUCH, justifyContent: 'center', alignSelf: 'flex-start' },
  deleteText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.parchmentMuted, textDecorationLine: 'underline' },
  pattern: { gap: 8, padding: space.lg, borderRadius: radius.lg, backgroundColor: T.raised },
});
