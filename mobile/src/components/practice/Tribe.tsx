import { StyleSheet, Text, View } from 'react-native';
import { GoldButton } from '@/components/GoldButton';
import { InviteCard } from '@/components/InviteCard';
import { LENS_TEXT, LensLabel } from '@/components/Lens';
import { Pressable } from '@/components/Pressable';
import type { TribeMember } from '@/lib/togetherTypes';
import { canAdd, groupTribe, MAX_TRIBE, RELATION_LABEL, RELATION_LINE, readLabel, tribeCountLine } from '@/lib/tribe';
import { labelStyle, colors, fonts, radius, space, themes } from '@/theme/tokens';
import { OTHER_PERSON_DETAILS } from '@/lib/privacyCopy';

const T = themes.practice;

/** The first screen of Together, before anyone is added: what you get, and one clear way to start. */
export function TribeIntro({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={{ gap: space.md }}>
      {/* One card: the question, what you will see in a minute, and the three things it reads, so the button is on
          the first screen. */}
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>My Tribe</Text>
        <Text accessibilityRole="header" style={styles.heroTitle}>Why do some people feel easy, and others do not?</Text>
        <Text style={styles.body}>Add someone and in a minute you will see how your designs fit:</Text>
        <View style={styles.benefitRow}>
          <LensLabel lens="vehicle">How you ask</LensLabel>
          <Text style={styles.small}>Bringing a plan or a question so you both feel heard.</Text>
        </View>
        <View style={styles.benefitRow}>
          <LensLabel lens="road">Where you line up</LensLabel>
          <Text style={styles.small}>Where your paths meet, and where your pace differs this year.</Text>
        </View>
        <View style={styles.benefitRow}>
          <LensLabel lens="stoplight">Where you spark</LensLabel>
          <Text style={styles.small}>Where your skies fit, soften or clash, strongest first.</Text>
        </View>
      </View>
      <GoldButton label="Add your first person" onPress={onAdd} />
      <Text style={styles.small}>{OTHER_PERSON_DETAILS}</Text>
    </View>
  );
}

function Initial({ name, relation }: { name: string; relation: TribeMember['relation'] }) {
  const tint = relation === 'romantic' ? LENS_TEXT.stoplight : LENS_TEXT.road;
  return (
    <View style={[styles.avatar, { borderColor: tint }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[styles.avatarText, { color: tint }]}>{(name.trim()[0] ?? '?').toUpperCase()}</Text>
    </View>
  );
}

/** Everyone saved, grouped, each one tappable to read the connection. */
export function TribeList({ people, onOpen, onAdd }: { people: TribeMember[]; onOpen: (id: string) => void; onAdd: () => void }) {
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>My Tribe</Text>
        <Text accessibilityRole="header" style={styles.heroTitle}>The people in your life</Text>
        <Text style={styles.small}>{tribeCountLine(people.length)}. Tap a name to see how you fit.</Text>
      </View>
      {groupTribe(people).map((g) => (
        <View key={g.relation} style={{ gap: space.sm }}>
          <Text accessibilityRole="header" style={styles.groupTitle}>{g.title}</Text>
          {g.members.map((m) => (
            <Pressable
              key={m.id}
              accessibilityRole="button"
              accessibilityLabel={`${readLabel(m.profile.label)}. ${RELATION_LABEL[m.relation]}.`}
              onPress={() => onOpen(m.id)}
              style={styles.member}
            >
              <Initial name={m.profile.label} relation={m.relation} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.memberName} numberOfLines={1}>{m.profile.label}</Text>
                <Text style={styles.small}>{RELATION_LABEL[m.relation]} · {RELATION_LINE[m.relation]}</Text>
              </View>
              <Text style={styles.chev}>›</Text>
            </Pressable>
          ))}
        </View>
      ))}
      {canAdd(people) ? (
        <GoldButton label="Add someone" onPress={onAdd} />
      ) : (
        <Text style={styles.small}>Your tribe is full at {MAX_TRIBE} people. Remove someone to add a new person.</Text>
      )}
      <InviteCard secondary />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: T.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: T.edge, padding: space.lg, gap: 12 },
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  heroTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  benefitRow: { gap: 2, paddingTop: space.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: T.rule },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  small: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  groupTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 27, color: colors.parchment, paddingTop: space.xs },
  member: {
    minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md,
    backgroundColor: T.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: T.edge,
  },
  memberName: { fontFamily: fonts.display, fontSize: 20, lineHeight: 27, color: colors.parchment },
  avatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: T.raised },
  avatarText: { fontFamily: fonts.display, fontSize: 20 },
  chev: { fontFamily: fonts.body, fontSize: 24, color: colors.parchmentMuted },
});
