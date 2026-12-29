import { StyleSheet, Text, View } from 'react-native';
import { PageIcon } from '@/components/PageIcon';
import { Mark } from '@/components/Mark';
import { router, type Href } from 'expo-router';
import { GoldButton } from '@/components/GoldButton';
import { zoneName } from '@/lib/copyText';
import type { BirthProfile } from '@/lib/api';
import { labelStyle, colors, fonts, radius, space, themes } from '@/theme/tokens';

function formatDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  if (h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function formatCoord(value: number, pos: string, neg: string): string {
  return `${Math.abs(value).toFixed(2)}° ${value >= 0 ? pos : neg}`;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

/** Shows exactly which birth details every number in the app was calculated from. */
export function BirthDataCard({ profile }: { profile: BirthProfile }) {
  const known = profile.birthTimeKnown !== false;
  const hasPlace = typeof profile.latitude === 'number' && typeof profile.longitude === 'number';
  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>What this chart is built from</Text>
      <Row label="Born" value={formatDate(profile.birthDate)} />
      <Row label="Birth time" value={known ? formatTime(profile.birthTime) : '12:00 PM (assumed)'} />
      <Row label="Place" value={profile.placeLabel ?? `${profile.city}, ${profile.country}`} />
      {hasPlace ? (
        <>
          <Row
            label="Coordinates"
            value={`${formatCoord(profile.latitude as number, 'N', 'S')}, ${formatCoord(profile.longitude as number, 'E', 'W')}`}
          />
          {profile.timezone ? <Row label="Time zone" value={zoneName(profile.timezone)} /> : null}
        </>
      ) : (
        <Text style={styles.note}>
          This chart was made before places were confirmed. Edit your birth details to confirm the exact place used.
        </Text>
      )}
      <View style={styles.badge}>
        {known ? <Mark name="check" style={styles.badgeText} /> : <PageIcon name="info" size={18} />}
        <Text style={[styles.badgeText, styles.badgeWords]}>
          {known ? 'Birth time entered: full accuracy' : 'No birth time: Rising, houses and Human Design are approximate'}
        </Text>
      </View>
      <GoldButton label="How this is calculated" variant="ghost" onPress={() => router.push('/method' as Href)} />
      <GoldButton label="About & your data" variant="ghost" onPress={() => router.push('/your-data' as Href)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: themes.chart.surface, borderRadius: radius.lg,
    padding: space.lg, gap: 10,
  },
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  rowLabel: { fontFamily: fonts.body, fontSize: 15, color: colors.parchmentMuted, flexShrink: 0 },
  rowValue: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment, textAlign: 'right', flexShrink: 1 },
  note: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: space.md, borderRadius: radius.md, backgroundColor: 'rgba(245,245,243,0.07)' },
  badgeWords: { flexShrink: 1 },
  badgeText: { ...labelStyle, lineHeight: 19, color: colors.parchment },
});
