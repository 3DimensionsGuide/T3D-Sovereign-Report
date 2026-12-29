import { memo } from 'react';
import { Mark } from '@/components/Mark';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SignalMarker, TIMING_LABEL, type SignalKind } from '@/components/Lens';
import { Pressable } from '@/components/Pressable';
import { DecideLink, TransitLink } from '@/components/TransitLink';
import { select } from '@/lib/haptics';
import { useRoadPick } from '@/store/useRoadPick';
import { chosenTrail, ROAD_CARD_TOP, ROAD_WIDTH, type Trail } from '@/lib/roadHero';
import { aspectVerb, bodyName, natalName } from '@/lib/skyText';
import { datedNear, seasonReach } from '@/lib/timelineText';
import type { ActiveSeason } from '@/lib/timelineTypes';
import { colors, fonts, guidance, space } from '@/theme/tokens';

const KIND: Record<ActiveSeason['nature'], SignalKind> = { flow: 'flow', friction: 'friction', neutral: 'neutral' };

const nameOf = (s: ActiveSeason) => `${bodyName(s.body)} ${aspectVerb(s.aspect)} your ${natalName(s.natal)}`;

interface Props {
  /** null while the timeline is loading. */
  seasons: ActiveSeason[] | null;
  trails: Trail[];
  width: number;
}

/**
 * What sits over the night road: the page title in the sky, a touch area on every trail, and one card naming the
 * chosen trail. The road itself is drawn behind the page (RoadArt); this keeps the room for it.
 */
export const RoadHero = memo(function RoadHero({ seasons, trails, width }: Props) {
  const { picked, pick } = useRoadPick();
  const current = chosenTrail(trails, picked);
  const top = useSafeAreaInsets().top;
  const scale = width / ROAD_WIDTH;
  // The page body starts under the clock and inside the side padding; the picture starts at the corner of the phone.
  const left = -space.lg;
  const up = -(top + space.lg);
  const now = new Date();
  const s = current ? seasons?.[current.index] : undefined;
  const place = current ? trails.indexOf(current) : -1;
  const next = trails.length > 1 ? trails[(place + 1) % trails.length] : undefined;
  const choose = (key: string) => { if (key !== current?.key) { select(); pick(key); } };

  return (
    <View>
      {/* The sky, as tall as the picture above the card. The card then stands in the page's own flow, so the page makes
          room for it however tall it gets: its two links take a second row on some charts and with larger text. */}
      <View style={{ minHeight: ROAD_CARD_TOP * scale + up }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.1} numberOfLines={1} adjustsFontSizeToFit style={styles.title}>The next 60 days</Text>
        <Text maxFontSizeMultiplier={1.2} style={guidance}>Read against your own chart.</Text>
      </View>

      {trails.map((t) => (
        <Pressable
          key={t.key}
          accessibilityRole="button"
          accessibilityState={{ selected: t.key === current?.key }}
          accessibilityLabel={seasons ? `${nameOf(seasons[t.index]!)}. ${TIMING_LABEL[KIND[t.nature]]}, until ${t.label}.` : undefined}
          onPress={() => choose(t.key)}
          style={[styles.touch, { left: t.tip.x * scale + left - 24, top: Math.min(t.tip.y, ROAD_CARD_TOP - 60) * scale + up - 26 }]}
        />
      ))}

      {seasons ? (
        <View>
          {s ? (
            <View style={styles.card}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${nameOf(s)}. ${TIMING_LABEL[KIND[s.nature]]}, until ${datedNear(s.windowEnd, now)}. ${seasonReach(s.exactAt, s.closest, now)}.${s.lord ? ' Lord of the Year.' : ''}${next ? ' Double tap for the next one.' : ''}`}
              disabled={!next}
              onPress={() => { if (next) choose(next.key); }}
              style={({ pressed }) => [styles.cardRow, pressed && { opacity: 0.8 }]}
            >
              <SignalMarker kind={KIND[s.nature]} size={28} />
              <View style={styles.cardText}>
                <Text maxFontSizeMultiplier={1.2} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.cardTitle}>
                  {nameOf(s)}{s.lord ? <Text style={styles.star}> ★</Text> : null}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.cardLine}>
                  {TIMING_LABEL[KIND[s.nature]]}, until {datedNear(s.windowEnd, now)}
                </Text>
                {/* The count shares the last line, so the transit's name always has the full width. */}
                <View style={styles.cardFoot}>
                  <Text maxFontSizeMultiplier={1.2} numberOfLines={2} style={[styles.cardMuted, styles.flex]}>{seasonReach(s.exactAt, s.closest, now)}</Text>
                  {next ? (
                    <View style={styles.countRow}>
                      <Text allowFontScaling={false} style={styles.count}>{place + 1} of {trails.length}</Text>
                      <Mark name="next" style={styles.count} maxScale={1} />
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
            <View style={styles.links}>
              <TransitLink body={s.body} natal={s.natal} aspect={s.aspect} windowStart={s.windowStart} windowEnd={s.windowEnd} small />
              <DecideLink transit={s} />
            </View>
            </View>
          ) : (
            <View accessible style={[styles.card, styles.cardRow]}>
              <View style={styles.cardText}>
                <Text maxFontSizeMultiplier={1.2} style={styles.cardTitle}>The road is clear</Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.cardLine}>No slow transits are touching your chart.</Text>
              </View>
            </View>
          )}
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 40, lineHeight: 50, color: colors.parchment },
  touch: { position: 'absolute', width: 48, height: 96 },
  cardRow: { minHeight: 96, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: 20, paddingVertical: 12 },
  card: {
    borderRadius: 28, backgroundColor: 'rgba(22,24,24,0.86)', borderTopWidth: 1, borderTopColor: 'rgba(245,245,243,0.2)',
  },
  /** One row on most phones. On a narrow phone, or with larger text, the second link moves below the first. */
  links: {
    marginHorizontal: 20, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: space.md,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(245,245,243,0.16)',
  },
  cardText: { flex: 1, gap: 1 },
  cardTitle: { fontFamily: fonts.bodyBold, fontSize: 20, lineHeight: 27, color: colors.parchment },
  star: { fontFamily: fonts.body, fontSize: 17, color: colors.gold },
  cardLine: { fontFamily: fonts.bodyMedium, fontSize: 15, lineHeight: 21, color: colors.parchment },
  cardMuted: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.parchmentMuted },
  cardFoot: { flexDirection: 'row', alignItems: 'flex-end', gap: space.sm },
  flex: { flex: 1 },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  count: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.parchmentMuted },
});
