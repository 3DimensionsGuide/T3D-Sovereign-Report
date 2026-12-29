import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type ReactNode,
} from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { TriadLoader } from '@/components/TriadLoader';
import { router, type Href } from 'expo-router';
import { ChartRequestError, requestExplain } from '@/lib/api';
import type { ExplainEntry, GlossaryGroup } from '@/lib/explainTypes';
import { useT3DStore } from '@/store/useT3DStore';
import { usePremium } from '@/lib/usePremium';
import { LockIcon } from '@/components/LockIcon';
import { labelStyle, colors, fonts, radius, space, TOUCH } from '@/theme/tokens';

import { LensLabel, type LensName } from '@/components/Lens';
import { PageIcon } from '@/components/PageIcon';
import { Sheet } from '@/components/Sheet';
import { chipTitle } from '@/lib/copyText';
import { SceneView } from '@/components/SceneView';
import { termDrawing } from '@/charts/termDrawings';
import { COSMIC, sameVehicle } from '@/lib/termIds';

export const GROUP_ACCENT: Record<GlossaryGroup, string> = {
  'Human Design': colors.vehicle,
  Astrology: colors.stoplight,
  Numerology: colors.road,
  Timing: colors.parchment,
};

const GROUP_LENS: Partial<Record<GlossaryGroup, LensName>> = { 'Human Design': 'vehicle', Astrology: 'stoplight', Numerology: 'road' };

interface ExplainContextValue {
  open: (id: string) => void;
}

const ExplainContext = createContext<ExplainContextValue>({ open: () => undefined });

export function useExplain(): ExplainContextValue {
  return useContext(ExplainContext);
}

/** Entries don't change during a session, so keep them. */
const cache = new Map<string, ExplainEntry>();

export function ExplainProvider({ children }: { children: ReactNode }) {
  const profile = useT3DStore((s) => s.profile);
  const chart = useT3DStore((s) => s.chart);
  const premium = usePremium();

  const [trail, setTrail] = useState<string[]>([]);
  const [entry, setEntry] = useState<ExplainEntry | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const currentId = trail[trail.length - 1] ?? null;
  const leadId = chart?.leadId;

  const open = useCallback((id: string) => setTrail([id]), []);
  const goTo = useCallback((id: string) => setTrail((t) => [...t, id]), []);
  const back = useCallback(() => setTrail((t) => t.slice(0, -1)), []);
  const close = useCallback(() => setTrail([]), []);

  useEffect(() => {
    if (!currentId || !leadId) {
      setEntry(null);
      return;
    }
    const key = `${leadId}|${currentId}|${premium ? 'p' : 'f'}`;
    const hit = cache.get(key);
    if (hit) {
      setEntry(hit);
      setError(null);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError(null);
    setEntry(null);
    requestExplain(currentId, premium)
      .then((e) => {
        cache.set(key, e);
        if (active) setEntry(e);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof ChartRequestError ? err.message : 'Something went wrong. Please try again.');
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [currentId, leadId, premium]);

  const value = useMemo(() => ({ open }), [open]);

  return (
    <ExplainContext.Provider value={value}>
      {children}
      <Sheet visible={currentId !== null} onClose={close} onBack={trail.length > 1 ? back : undefined} page={currentId}>
        {(leave) => (
          loading ? (
            <View style={styles.center} accessibilityLiveRegion="polite">
              <TriadLoader />
              <Text style={styles.muted}>Looking that up…</Text>
            </View>
          ) : error ? (
            <View style={styles.center}>
              <Text accessibilityRole="alert" style={styles.error}>{error}</Text>
            </View>
          ) : entry ? (
            <>
              <GroupLabel group={entry.group} />
              <Text accessibilityRole="header" style={styles.title}>{entry.title}</Text>
              <Text style={styles.summary}>{entry.summary}</Text>
              {/* Your own placement comes before the general explanation. */}
              {entry.yours ? (
                <View style={styles.yours}>
                  <Text style={styles.yoursLabel}>{currentId?.startsWith(COSMIC) ? 'In your Cosmic Vehicle' : 'In your chart'}</Text>
                  <Text style={styles.body}>{entry.yours}</Text>
                </View>
              ) : null}
              <TermPicture id={entry.id} />
              {entry.body.map((p) => (
                <Text key={p} style={styles.body}>{p}</Text>
              ))}
              {entry.locked ? (
                <View style={styles.locked} accessible accessibilityLabel="The full explanation is part of Premium. Subscriptions are not open yet.">
                  <LockIcon size={18} />
                  <Text style={styles.lockedText}>The full explanation is part of Premium. Subscriptions are not open yet.</Text>
                </View>
              ) : null}
              {entry.locked ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="See what Premium includes"
                  onPress={() => leave(() => router.push('/premium' as unknown as Href))}
                  style={styles.browse}
                >
                  <Text style={styles.browseText}>See what Premium includes</Text>
                </Pressable>
              ) : null}
              {entry.relatedEntries.length ? (
                <View style={styles.related}>
                  <Text style={styles.yoursLabel}>Related</Text>
                  <View style={styles.chipWrap}>
                    {entry.relatedEntries.map((r) => (
                      <Pressable
                        key={r.id}
                        accessibilityRole="button"
                        accessibilityLabel={`Explain ${r.title}`}
                        onPress={() => goTo(sameVehicle(currentId, r.id))}
                        style={styles.chip}
                      >
                        <Text style={styles.chipText}>{chipTitle(r.id, r.title)}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Browse all terms"
                onPress={() => leave(() => router.push('/glossary'))}
                style={styles.browse}
              >
                <Text style={styles.browseText}>Browse all terms</Text>
              </Pressable>
            </>
          ) : null
        )}
      </Sheet>
    </ExplainContext.Provider>
  );
}

/** Which part of T3D the term belongs to, with its drawn sign. */
function GroupLabel({ group }: { group: GlossaryGroup }) {
  const lens = GROUP_LENS[group];
  if (lens) return <LensLabel lens={lens}>{group}</LensLabel>;
  return (
    <View style={styles.group}>
      <PageIcon name="clock" size={15} />
      <Text style={styles.yoursLabel}>{group}</Text>
    </View>
  );
}

/** The small drawing for a term, when it has one. */
function TermPicture({ id }: { id: string }) {
  const drawing = useMemo(() => termDrawing(id), [id]);
  if (!drawing) return null;
  return (
    <View style={styles.picture}>
      <SceneView scene={drawing.scene} label={drawing.label} />
    </View>
  );
}

/** Inline text you can tap to learn what it means. */
export function Term({
  id, children, style,
}: {
  id: string;
  children: ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const { open } = useExplain();
  return (
    <Text
      accessibilityRole="button"
      accessibilityHint="Opens an explanation"
      onPress={() => open(id)}
      style={[styles.term, style]}
    >
      {children}
    </Text>
  );
}

/** A whole row or chip you can tap to learn what it means. */
export function TermPressable({
  id, children, style, label,
}: {
  id: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  label?: string;
}) {
  const { open } = useExplain();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens an explanation"
      onPress={() => open(id)}
      style={({ pressed }) => [style, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: space.md, paddingVertical: space.xl },
  muted: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted },
  error: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.danger, textAlign: 'center' },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 28, lineHeight: 35, color: colors.parchment },
  summary: { fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 25, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 17, lineHeight: 27, color: colors.parchment },
  picture: {
    borderRadius: radius.md,
    backgroundColor: colors.obsidian,
    padding: space.sm,
  },
  yours: {
    gap: 6,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
  },
  locked: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: space.md, borderRadius: radius.md,
    backgroundColor: colors.quiet,
  },
  lockedText: { flex: 1, fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 22, color: colors.parchment },
  yoursLabel: { ...labelStyle, color: colors.parchmentMuted },
  group: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  related: { gap: 8 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: TOUCH,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceRaised,
  },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  browse: {
    minHeight: TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    marginTop: space.sm,
    backgroundColor: colors.quiet,
  },
  browseText: { fontFamily: fonts.bodyBold, fontSize: 13, letterSpacing: 0.3, color: colors.parchment },
  term: {
    textDecorationLine: 'underline',
    textDecorationStyle: 'dotted',
    textDecorationColor: colors.parchment,
  },
  pressed: { opacity: 0.7 },
});
