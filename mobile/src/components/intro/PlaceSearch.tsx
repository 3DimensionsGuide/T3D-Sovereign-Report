import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { RowField, RowGroup } from '@/components/intro/RowField';
import { ChartRequestError, requestPlaceSearch, type PlaceSuggestion } from '@/lib/api';
import { zoneName } from '@/lib/copyText';
import { select } from '@/lib/haptics';
import { colors, fonts, space } from '@/theme/tokens';

/** Long enough that a word typed quickly asks once, short enough to feel immediate. */
const PAUSE_MS = 320;
const SHOWN = 4;

interface Props {
  text: string;
  onText: (text: string) => void;
  birthDate: string;
  onChoose: (place: PlaceSuggestion) => void;
}

/**
 * One field and a short list. Each choice names its region and country and shows its time zone, which is what tells
 * two towns with one name apart, so choosing one also confirms it.
 */
export function PlaceSearch({ text, onText, birthDate, onChoose }: Props) {
  const [found, setFound] = useState<{ query: string; places: PlaceSuggestion[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const kept = useRef(new Map<string, PlaceSuggestion[]>());
  const query = text.trim().replace(/\s+/g, ' ');

  useEffect(() => {
    setError(null);
    if (query.length < 2) { setFound(null); setBusy(false); return undefined; }
    const old = kept.current.get(query.toLowerCase());
    if (old) { setFound({ query, places: old }); setBusy(false); return undefined; }
    let current = true;
    setBusy(true);
    const timer = setTimeout(() => {
      requestPlaceSearch(query, birthDate)
        .then((places) => {
          kept.current.set(query.toLowerCase(), places);
          if (current) setFound({ query, places });
        })
        .catch((e: unknown) => {
          if (current) { setFound(null); setError(e instanceof ChartRequestError ? e.message : 'City search is not working right now. Please try again.'); }
        })
        .finally(() => { if (current) setBusy(false); });
    }, PAUSE_MS);
    return () => { current = false; clearTimeout(timer); };
  }, [query, birthDate]);

  const places = found?.places.slice(0, SHOWN) ?? [];
  return (
    <View style={styles.wrap}>
      <RowGroup>
        <RowField label="City" value={text} onChangeText={onText} placeholder="Start typing" autoCapitalize="words" autoCorrect={false} spellCheck={false}
          accessibilityHint="Type the city where you were born, then choose it from the list." returnKeyType="search"
          right={busy && query.length >= 2 ? <Text style={styles.detail}>Looking…</Text> : null} />
      </RowGroup>
      {places.length ? (
        <RowGroup>
          {places.map((p, i) => (
            <Pressable
              key={`${p.label}${p.latitude}`}
              accessibilityRole="button"
              accessibilityLabel={`${p.label}, ${zoneName(p.timezone)}${p.utcOffset ? `, ${p.utcOffset}` : ''}`}
              onPress={() => { select(); onChoose(p); }}
              style={[styles.row, i > 0 && styles.rule]}
            >
              <View style={styles.line}>
                <Text numberOfLines={1} style={styles.city}>{p.city}</Text>
                <Text numberOfLines={1} style={styles.detail}>{zoneName(p.timezone)}</Text>
              </View>
              <Text numberOfLines={1} style={styles.detail}>{[p.region, p.country].filter(Boolean).join(', ')}</Text>
            </Pressable>
          ))}
        </RowGroup>
      ) : null}
      {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{'⚠  '}{error}</Text> : null}
      {!error && !busy && found && found.places.length === 0 ? (
        <Text accessibilityLiveRegion="polite" style={styles.note}>
          No match yet. Check the spelling, or add the state or country after a comma, like “Harbor City, California”.
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.md },
  // Two short lines, so four choices fit above the keyboard.
  row: { minHeight: 54, paddingVertical: 6, paddingHorizontal: space.md, justifyContent: 'center' },
  rule: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  line: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.sm },
  city: { flexShrink: 1, fontFamily: fonts.bodyMedium, fontSize: 17, lineHeight: 23, color: colors.parchment },
  detail: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.parchmentMuted },
  note: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  error: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.danger },
});
