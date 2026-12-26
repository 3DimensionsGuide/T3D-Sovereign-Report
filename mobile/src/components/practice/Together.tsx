import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { Pressable } from '@/components/Pressable';
import { TriadLoader } from '@/components/TriadLoader';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Field } from '@/components/Field';
import { Segmented } from '@/components/Segmented';
import { GoldButton } from '@/components/GoldButton';
import { ErrorState, LoadingState } from '@/components/StatusViews';
import { LensLabel } from '@/components/Lens';
import {
  ChartRequestError, requestDecideTogether, requestPlaceCheck, type PlaceCandidate,
} from '@/lib/api';
import type { DecideTogether, HdConnections, NumberPair, PartnerProfile, Synastry, TogetherPerson, CenterEffects, HouseOverlays, TribeMember, TribeRelation } from '@/lib/togetherTypes';
import { trackAction } from '@/lib/track';
import { RELATION_LABEL, RELATION_OPTIONS } from '@/lib/tribe';
import { TribeIntro, TribeList } from '@/components/practice/Tribe';
import { localDateString } from '@/lib/useTimeline';
import { usePartnerStore } from '@/store/usePartnerStore';
import { useT3DStore } from '@/store/useT3DStore';
import { labelStyle, colors, fonts, radius, space, themes } from '@/theme/tokens';

import { AccentView } from '@/components/AccentView';
import { TypeShape } from '@/components/practice/TypeShape';
import { spokenPair, typeShapeKind } from '@/lib/typeShapes';
import { clockTime } from '@/lib/copyText';
import { OTHER_PERSON_FORM } from '@/lib/privacyCopy';

const T = themes.practice;
const sc = (t: string): string => t.charAt(0) + t.slice(1).toLowerCase().replace(/ · /g, ' · ');
const pad = (n: number) => String(n).padStart(2, '0');
const dateString = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const timeString = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

function PartnerForm({ member, onDone, onCancel }: { member?: TribeMember; onDone: (id: string | null) => void; onCancel?: () => void }) {
  const saved = member?.profile ?? null;
  const addPerson = usePartnerStore((s) => s.addPerson);
  const updatePerson = usePartnerStore((s) => s.updatePerson);
  const [relation, setRelation] = useState<TribeRelation>(member?.relation ?? 'friend');
  const [today] = useState(() => new Date());
  const [label, setLabel] = useState(saved?.label ?? '');
  const [place, setPlace] = useState('');
  const [birthDate, setBirthDate] = useState<Date | null>(saved ? new Date(`${saved.birthDate}T12:00:00`) : null);
  const [pickingDate, setPickingDate] = useState(false);
  const [pickingTime, setPickingTime] = useState(false);
  const [birthTime, setBirthTime] = useState<Date | null>(saved?.birthTime ? new Date(`2000-01-01T${saved.birthTime}:00`) : null);
  const [timeKnown, setTimeKnown] = useState(saved ? saved.birthTime !== null : true);
  const timeUnknown = !timeKnown;
  const [candidates, setCandidates] = useState<PlaceCandidate[] | null>(null);
  const [chosen, setChosen] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onCheck() {
    setError(null);
    if (label.trim().length < 1) return setError('Please enter a name or nickname.');
    if (!birthDate) return setError('Please choose their birth date.');
    if (timeKnown && !birthTime) return setError('Please choose their birth time, or switch on "Birth time unknown".');
    const cut = place.lastIndexOf(',');
    const city = cut > 0 ? place.slice(0, cut).trim() : '';
    const country = cut > 0 ? place.slice(cut + 1).trim() : '';
    if (!city || !country) return setError('Please enter their birth place as city, then country. For example: Austin, United States.');
    setLoading(true);
    try {
      setCandidates(await requestPlaceCheck(city, country, dateString(birthDate as Date)));
      setChosen(0);
    } catch (e) {
      setError(e instanceof ChartRequestError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function onSave() {
    const place = candidates?.[chosen];
    if (!place) return;
    const profile: PartnerProfile = {
      label: label.trim().slice(0, 24),
      birthDate: dateString(birthDate as Date),
      birthTime: timeKnown && birthTime ? timeString(birthTime) : null,
      placeLabel: place.label,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
    };
    if (member) {
      updatePerson(member.id, profile, relation);
      onDone(member.id);
    } else {
      const id = addPerson(profile, relation);
      if (id) trackAction('tribe_added');
      onDone(id);
    }
  }

  if (candidates) {
    return (
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Confirm their details</Text>
        <Text accessibilityRole="header" style={styles.title}>Is this right?</Text>
        <Text style={styles.body}>
          {label.trim()}, born {birthDate?.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          {timeKnown && birthTime ? ` at ${clockTime(birthTime, 'en-US')}` : ', birth time not known'}.
        </Text>
        <Text style={styles.small}>Check the place especially. A wrong match changes their Human Design.</Text>
        {candidates.map((c, i) => (
          <Pressable
            key={`${c.label}-${c.latitude}`}
            accessibilityRole="radio"
            accessibilityState={{ selected: i === chosen }}
            accessibilityLabel={`${c.label}, time zone ${c.timezone}`}
            onPress={() => setChosen(i)}
            style={[styles.placeRow, i === chosen && { borderColor: colors.gold }]}
          >
            <Text style={styles.mark}>{i === chosen ? '◉' : '○'}</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.placeLabel}>{c.label}</Text>
              <Text style={styles.small}>{c.timezone}{c.utcOffset ? ` (${c.utcOffset} on that date)` : ''}</Text>
            </View>
          </Pressable>
        ))}
        <GoldButton label={member ? 'Save changes' : 'Add to My Tribe'} onPress={onSave} />
        <GoldButton label="Change details" variant="ghost" onPress={() => setCandidates(null)} />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <Text style={styles.eyebrow}>{member ? 'Edit person' : 'Add to My Tribe'}</Text>
      <Text accessibilityRole="header" style={styles.title}>{member ? `Update ${member.profile.label}` : 'Who would you like to add?'}</Text>
      <Text style={styles.body}>
        {OTHER_PERSON_FORM}
      </Text>
      <Text style={styles.pickerLabel}>How do you know them?</Text>
      <Segmented options={RELATION_OPTIONS} value={relation} onChange={setRelation} compact />
      <Field label="Name or nickname" value={label} onChangeText={setLabel} maxLength={24} autoCapitalize="words" autoCorrect={false} spellCheck={false} returnKeyType="next" />
      <View style={styles.pickerRow}>
        <Text style={styles.pickerLabel}>Their birth date</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={birthDate ? `Their birth date, ${dateString(birthDate)}. Change` : 'Choose their birth date'}
          onPress={() => { if (!birthDate) setBirthDate(new Date(1990, 0, 1, 12, 0)); setPickingDate((v) => !v); }}
          style={styles.chooseBtn}
        >
          <Text style={styles.chooseText}>
            {birthDate ? birthDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Choose date'}
          </Text>
        </Pressable>
      </View>
      {pickingDate && birthDate ? (
        <View style={{ gap: space.sm }}>
          <DateTimePicker value={birthDate} mode="date" display="spinner" themeVariant="dark" maximumDate={today}
            minimumDate={new Date(1900, 0, 1)} onValueChange={(_e: unknown, v: Date) => setBirthDate(v)} accessibilityLabel="Their birth date" />
          <GoldButton label="Use this date" onPress={() => setPickingDate(false)} />
        </View>
      ) : null}
      {timeKnown ? (
      <View style={styles.pickerRow}>
        <Text style={styles.pickerLabel}>Their birth time</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={birthTime ? `Their birth time, ${timeString(birthTime)}. Change` : 'Choose their birth time'}
            onPress={() => { if (!birthTime) setBirthTime(new Date(2000, 0, 1, 12, 0)); setPickingTime((v) => !v); }}
            style={styles.chooseBtn}
          >
            <Text style={styles.chooseText}>
              {birthTime ? clockTime(birthTime, 'en-US') : 'Choose time'}
            </Text>
          </Pressable>
      </View>
      ) : null}
      {timeKnown && pickingTime && birthTime ? (
        <View style={{ gap: space.sm }}>
          <DateTimePicker value={birthTime} mode="time" display="spinner" themeVariant="dark"
            onValueChange={(_e: unknown, v: Date) => setBirthTime(v)} accessibilityLabel="Their birth time" />
          <GoldButton label="Use this time" onPress={() => setPickingTime(false)} />
        </View>
      ) : null}
      <View style={styles.pickerRow}>
        <Text style={styles.pickerLabel}>Birth time unknown</Text>
        <Switch value={timeUnknown} onValueChange={(v) => setTimeKnown(!v)} trackColor={{ false: colors.switchOff, true: colors.gold }} ios_backgroundColor={colors.switchOff}
          accessibilityLabel="Birth time unknown" />
      </View>
      {!timeKnown ? (
        <Text style={styles.small}>
          We check every hour of that day. If their Type or Authority is the same all day, the reading is exact. If not, we tell you.
        </Text>
      ) : null}
      <Field label="Birth place (city, country)" value={place} onChangeText={setPlace} autoCapitalize="words" placeholder="e.g. Austin, United States" />
      {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{'⚠  '}{error}</Text> : null}
      <GoldButton label="Continue" onPress={onCheck} loading={loading} />
      {onCancel ? <GoldButton label="Cancel" variant="ghost" onPress={onCancel} /> : null}
    </View>
  );
}

function TypePair({ a, b }: { a: TogetherPerson; b: TogetherPerson }) {
  const cell = (p: TogetherPerson) => {
    const sure = p.certainty === 'sure';
    return (
      <View key={p.label} style={styles.pairCell}>
        <TypeShape kind={sure ? typeShapeKind(p.type) : null} size={84} />
        <Text style={styles.pairName} numberOfLines={1}>{p.label}</Text>
        <Text style={styles.pairType}>{sure ? (p.type ?? 'Type unknown') : 'Depends on birth time'}</Text>
      </View>
    );
  };
  return (
    <View style={styles.pair} accessible accessibilityLabel={spokenPair(
      { label: a.label, type: a.certainty === 'sure' ? a.type : null },
      { label: b.label, type: b.certainty === 'sure' ? b.type : null },
    )}>
      {cell(a)}
      {cell(b)}
    </View>
  );
}

function PersonCard({ p }: { p: TogetherPerson }) {
  return (
    <AccentView style={[styles.person, { borderLeftColor: colors.vehicle }]}>
      <LensLabel lens="vehicle">{p.label}</LensLabel>
      {p.certainty === 'sure' ? (
        <>
          <Text style={styles.personTitle}>{p.type ?? 'Type unknown'} · {p.authority ?? 'Authority unknown'}</Text>
          {p.strategy ? <Text style={styles.small}>Strategy: {p.strategy}</Text> : null}
          {p.paceText ? <Text style={styles.small}>{p.paceText}.</Text> : null}
          {p.prompt ? <Text style={styles.body}>{p.label === 'You' ? 'First check' : `A question to ask ${p.label}`}: {p.prompt}</Text> : null}
        </>
      ) : (
        <>
          <Text style={styles.personTitle}>Depends on the birth time</Text>
          <Text style={styles.small}>Across that day the result could be:</Text>
          {p.possibilities.map((x) => <Text key={x} style={styles.body}>•  {x}</Text>)}
        </>
      )}
    </AccentView>
  );
}


type View_ = 'decide' | 'channels' | 'numbers' | 'sky';
const VIEW_OPTIONS: ReadonlyArray<{ value: View_; label: string }> = [
  { value: 'decide', label: 'Deciding' },
  { value: 'channels', label: 'Channels' },
  { value: 'numbers', label: 'Numbers' },
  { value: 'sky', label: 'Sky' },
];

function Unavailable({ what }: { what: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.body}>We could not build {what} this time. Please try again in a moment.</Text>
    </View>
  );
}

function CentersSection({ e }: { e: CenterEffects }) {
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.card}>
        <LensLabel lens="vehicle">{sc("HUMAN DESIGN · CENTERS")}</LensLabel>
        <Text accessibilityRole="header" style={styles.title}>Defined and open centers</Text>
        <Text style={styles.small}>{e.intro}</Text>
      </View>
      {e.note ? <View style={styles.noteBox}><Text style={styles.body}>{e.note}</Text></View> : null}
      {e.items.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.body}>No center is defined for one of you and open for the other, so nothing is amplified between you in this way.</Text>
        </View>
      ) : null}
      {e.items.map((i) => (
        <AccentView key={i.center} style={[styles.person, { borderLeftColor: colors.vehicle }]}>
          <Text style={styles.personTitle}>{i.center}  <Text style={styles.small}>{i.theme}</Text></Text>
          <Text style={styles.small}>{i.holders}</Text>
          <Text style={styles.body}>{i.brings} {i.feels}</Text>
          <Text style={styles.small}>Worth noticing: {i.watch}</Text>
          <Text style={styles.small}>{i.grows}</Text>
        </AccentView>
      ))}
      {e.bothDefined.length > 0 ? (
        <View style={styles.rowBox}>
          <Text style={styles.personTitle}>Defined for both of you: {e.bothDefined.join(', ')}</Text>
          <Text style={styles.small}>{e.bothDefinedText}</Text>
        </View>
      ) : null}
      {e.bothOpen.length > 0 ? (
        <View style={styles.rowBox}>
          <Text style={styles.personTitle}>Open for both of you: {e.bothOpen.join(', ')}</Text>
          <Text style={styles.small}>{e.bothOpenText}</Text>
        </View>
      ) : null}
      <Text style={styles.small}>{e.closing}</Text>
    </View>
  );
}

function HousesSection({ h }: { h: HouseOverlays }) {
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.card}>
        <LensLabel lens="stoplight">{sc("ASTROLOGY · HOUSE OVERLAYS")}</LensLabel>
        <Text accessibilityRole="header" style={styles.title}>Where you land in each other{'’'}s lives</Text>
        <Text style={styles.small}>{h.intro}</Text>
      </View>
      {h.note ? <View style={styles.noteBox}><Text style={styles.body}>{h.note}</Text></View> : null}
      {h.groups.map((g) => (
        <View key={g.title} style={{ gap: space.md }}>
          <Text accessibilityRole="header" style={styles.personTitle}>{g.title}</Text>
          {g.items.map((i) => (
            <View key={i.line} style={[styles.person, { borderLeftColor: colors.stoplight }]}>
              <Text style={styles.personTitle}>{i.line}</Text>
              <Text style={styles.small}>{i.theme}</Text>
              <Text style={styles.body}>{i.text}</Text>
            </View>
          ))}
        </View>
      ))}
      <Text style={styles.small}>{h.closing}</Text>
    </View>
  );
}

/** Channel groups to show. Dominance is split by who carries the channel, each with its own note. */
function connectionGroups(c: HdConnections) {
  type Row = HdConnections['items'][number];
  const groups: Array<{ key: string; title: string; mark: string; what: string; feels: string; watch: string; rows: Row[] }> = [];
  for (const k of c.kinds) {
    const rows = c.items.filter((i) => i.kind === k.kind);
    if (rows.length === 0) continue;
    const base = { title: k.title, what: k.what, feels: k.feels };
    if (k.bySide && rows.every((r) => r.bringer)) {
      for (const side of ['you', 'them'] as const) {
        const sideRows = rows.filter((r) => r.bringer === side);
        if (sideRows.length > 0) groups.push({ key: `${k.kind}-${side}`, ...base, ...k.bySide[side], rows: sideRows });
      }
    } else {
      groups.push({ key: k.kind, ...base, mark: k.mark, watch: k.watch, rows });
    }
  }
  return groups;
}

function ChannelsView({ c, e, partnerLabel }: { c: HdConnections | null; e: CenterEffects | null; partnerLabel: string }) {
  if (!c) return <Unavailable what="the channel connections" />;
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.card}>
        <LensLabel lens="vehicle">{sc("HUMAN DESIGN · CHANNELS")}</LensLabel>
        <Text accessibilityRole="header" style={styles.title}>How your charts connect</Text>
        <Text style={styles.small}>
          When two charts sit side by side, a channel can be completed, shared, or carried by one of you. There are four ways this happens.
        </Text>
      </View>
      {c.note ? <View style={styles.noteBox}><Text style={styles.body}>{c.note}</Text></View> : null}
      {c.items.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.body}>
            You and {partnerLabel} do not share a channel connection. That is common. Your connection then tends to come more from the
            centers you each carry and from how you choose to spend time together.
          </Text>
        </View>
      ) : null}
      {connectionGroups(c).map((g) => (
        <View key={g.key} style={[styles.person, { borderLeftColor: colors.vehicle }]}>
          <LensLabel lens="vehicle">{`${g.title} · ${g.mark}`}</LensLabel>
          <Text style={styles.small}>{g.what}</Text>
          <Text style={styles.body}>{g.feels}</Text>
          {g.rows.map((r) => (
            <View key={r.channel} style={styles.rowBox}>
              <Text style={styles.personTitle}>
                {r.channel}  <Text style={styles.small}>{[...r.gates].sort((a, b) => a - b).join('–')}</Text>
              </Text>
              <Text style={styles.small}>{r.centers}</Text>
              <Text style={styles.body}>{r.holders}</Text>
            </View>
          ))}
          <Text style={styles.small}>Worth noticing: {g.watch}</Text>
        </View>
      ))}
      <Text style={styles.small}>{c.closing}</Text>
      {e ? <CentersSection e={e} /> : null}
    </View>
  );
}

function NumbersView({ n }: { n: NumberPair | null }) {
  if (!n) return <Unavailable what="the number reading" />;
  const Block = ({ b }: { b: NumberPair['lifePath'] }) => (
    <View style={[styles.person, { borderLeftColor: colors.road }]}>
      <Text style={styles.personTitle}>{b.title}</Text>
      <Text style={styles.body}>{b.text}</Text>
      {b.bring.map((x) => <Text key={x.who} style={styles.small}>•  {x.text}</Text>)}
    </View>
  );
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.card}>
        <LensLabel lens="road">{sc("NUMEROLOGY · THE TWO OF YOU")}</LensLabel>
        <Text accessibilityRole="header" style={styles.title}>Your numbers side by side</Text>
        <Text style={styles.small}>Life Path shows each person's long road. Personal Year shows the pace of this year.</Text>
      </View>
      <Block b={n.lifePath} />
      <Block b={n.year} />
      <Text style={styles.small}>{n.closing}</Text>
    </View>
  );
}

function SkyView({ s, h }: { s: Synastry | null; h: HouseOverlays | null }) {
  if (!s) return <Unavailable what="the sky connections" />;
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.card}>
        <LensLabel lens="stoplight">{sc("ASTROLOGY · CONNECTIONS")}</LensLabel>
        <Text accessibilityRole="header" style={styles.title}>Where your skies touch</Text>
        <Text style={styles.small}>The closest links between your two birth charts, strongest first.</Text>
      </View>
      {s.note ? <View style={styles.noteBox}><Text style={styles.body}>{s.note}</Text></View> : null}
      {s.items.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.body}>No close links turned up between the main points we compare. That does not say anything about the two of you. It only means no single pairing stands out.</Text>
        </View>
      ) : null}
      {s.items.map((i) => (
        <View key={i.line} style={[styles.person, { borderLeftColor: colors.stoplight }]}>
          <Text style={styles.personTitle}>{i.line}</Text>
          <Text style={styles.small}>
            {i.aspect[0].toUpperCase() + i.aspect.slice(1)}, {i.orb.toFixed(1)}° from exact · {i.theme}
          </Text>
          <Text style={styles.body}>{i.text}</Text>
        </View>
      ))}
      <Text style={styles.small}>{s.closing}</Text>
      {h ? <HousesSection h={h} /> : null}
    </View>
  );
}

/** The four views of two people. Used for a saved person and for an invite. */
export function TogetherReading({ data, partnerLabel, relation }: { data: DecideTogether; partnerLabel: string; relation?: string }) {
  const [view, setView] = useState<View_>('decide');
  return (
    <View style={{ gap: space.md }}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>{relation ?? 'Together'}</Text>
        <Text accessibilityRole="header" style={styles.title}>You and {partnerLabel}</Text>
        <Text style={styles.small}>
          Four views of the two of you. Each of you still decides through your own Strategy and Authority.
        </Text>
      </View>

      <Segmented options={VIEW_OPTIONS} value={view} onChange={setView} compact />

      {view === 'channels' ? <ChannelsView c={data.connections} e={data.centers} partnerLabel={partnerLabel} /> : null}
      {view === 'numbers' ? <NumbersView n={data.numbers} /> : null}
      {view === 'sky' ? <SkyView s={data.sky} h={data.houses} /> : null}

      {view === 'decide' ? (
      <View style={{ gap: space.md }}>
      <TypePair a={data.people[0]} b={data.people[1]} />
      {data.people.map((p) => <PersonCard key={p.label} p={p} />)}
      {data.note ? <View style={styles.noteBox}><Text style={styles.body}>{data.note}</Text></View> : null}

      {data.tempo ? (
        <View style={[styles.person, { borderLeftColor: colors.vehicle }]}>
          <LensLabel lens="vehicle">{sc("YOUR TEMPO")}</LensLabel>
          <Text style={styles.personTitle}>{data.tempo.title}</Text>
          <Text style={styles.body}>{data.tempo.text}</Text>
        </View>
      ) : null}

      {data.approach ? (
        <View style={styles.card}>
          <Text style={styles.eyebrow}>Bringing a decision to each other</Text>
          {data.approach.map((a) => (
            <View key={a.forLabel} style={{ gap: 6 }}>
              <Text style={styles.personTitle}>For {a.forLabel === 'You' ? 'you' : a.forLabel}</Text>
              <Text style={styles.body}>{a.howToAsk}</Text>
              {a.theirPart ? <Text style={styles.small}>{a.forLabel === 'You' ? 'Your part' : `${a.forLabel}'s part`}: {a.theirPart}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.eyebrow}>Your steps</Text>
        {data.steps.map((s, i) => (
          <View key={s} style={styles.stepRow}>
            <Text style={styles.stepNum}>{i + 1}</Text>
            <Text style={[styles.body, { flex: 1 }]}>{s}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.small}>{data.closing}</Text>
      </View>
      ) : null}

    </View>
  );
}

function Reading({ member, onBack, onEdit }: { member: TribeMember; onBack: () => void; onEdit: () => void }) {
  const partner = member.profile;
  const profile = useT3DStore((s) => s.profile);
  const chart = useT3DStore((s) => s.chart);
  const removePerson = usePartnerStore((s) => s.removePerson);
  const [data, setData] = useState<DecideTogether | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!profile || !chart) return;
    setError(null);
    setLoading(true);
    try {
      setData(await requestDecideTogether(localDateString(), profile.birthTimeKnown !== false, partner));
    } catch (e) {
      setError(e instanceof ChartRequestError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [profile, chart, partner]);

  useEffect(() => {
    void load();
  }, [load]);

  const back = <GoldButton label="Back to My Tribe" variant="ghost" onPress={onBack} />;

  if (loading && !data) {
    return (
      <View style={{ gap: space.md }}>
        {back}
        <View style={styles.center} accessibilityLiveRegion="polite">
          <TriadLoader />
          <Text style={styles.small}>Reading the two of you…</Text>
        </View>
      </View>
    );
  }
  if (error || !data) {
    return (
      <View style={{ gap: space.md }}>
        {back}
        <ErrorState message={error ?? 'Something went wrong. Try again in a moment.'} onRetry={load} />
      </View>
    );
  }

  return (
    <View style={{ gap: space.md }}>
      {back}
      <TogetherReading data={data} partnerLabel={partner.label} relation={RELATION_LABEL[member.relation]} />
      <GoldButton label="Edit person" variant="ghost" onPress={onEdit} />
      <GoldButton
        label="Remove from My Tribe"
        variant="ghost"
        onPress={() =>
          Alert.alert(`Remove ${partner.label}?`, 'Their birth details will be deleted from this phone.', [
            { text: 'Keep', style: 'cancel' },
            { text: 'Remove', style: 'destructive', onPress: () => { removePerson(member.id); onBack(); } },
          ])
        }
      />
    </View>
  );
}

type Screen_ = { kind: 'list' } | { kind: 'add' } | { kind: 'edit'; id: string } | { kind: 'read'; id: string };

/** My Tribe: the people you read connections with. */
export function Together() {
  const people = usePartnerStore((s) => s.people);
  const [screen, setScreen] = useState<Screen_>({ kind: 'list' });
  const find = (id: string) => people.find((p) => p.id === id);

  if (screen.kind === 'add') {
    return <PartnerForm onDone={(id) => setScreen(id ? { kind: 'read', id } : { kind: 'list' })} onCancel={() => setScreen({ kind: 'list' })} />;
  }
  if (screen.kind === 'edit') {
    const m = find(screen.id);
    if (m) return <PartnerForm member={m} onDone={(id) => setScreen({ kind: 'read', id: id ?? m.id })} onCancel={() => setScreen({ kind: 'read', id: m.id })} />;
  }
  if (screen.kind === 'read') {
    const m = find(screen.id);
    if (m) return <Reading member={m} onBack={() => setScreen({ kind: 'list' })} onEdit={() => setScreen({ kind: 'edit', id: m.id })} />;
  }
  if (people.length === 0) return <TribeIntro onAdd={() => setScreen({ kind: 'add' })} />;
  return <TribeList people={people} onOpen={(id) => setScreen({ kind: 'read', id })} onAdd={() => setScreen({ kind: 'add' })} />;
}

const styles = StyleSheet.create({
  card: { backgroundColor: T.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: T.edge, padding: space.lg, gap: 12 },
  person: { backgroundColor: T.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: T.edge, borderLeftWidth: 4, padding: space.lg, gap: 8 },
  noteBox: { padding: space.md, borderRadius: radius.md, backgroundColor: T.raised, borderWidth: 1, borderColor: colors.gold },
  eyebrow: { ...labelStyle, color: colors.parchmentMuted },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 24, lineHeight: 31, color: colors.parchment },
  personTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 20, lineHeight: 27, color: colors.parchment },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.parchment },
  small: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  error: { fontFamily: fonts.body, fontSize: 15, color: colors.danger },
  center: { alignItems: 'center', gap: space.sm, paddingVertical: space.xl },
  pickerRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  chooseBtn: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, borderRadius: radius.md, borderWidth: 1, borderColor: colors.gold, backgroundColor: T.raised },
  chooseText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  pickerLabel: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment, flexShrink: 1 },
  placeRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: T.edge },
  mark: { fontSize: 20, color: colors.gold },
  placeLabel: { fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.parchment },
  rowBox: { gap: 4, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.hairline },
  pair: { flexDirection: 'row', gap: space.md, backgroundColor: T.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: T.edge, padding: space.lg },
  pairCell: { flex: 1, alignItems: 'center', gap: 4 },
  pairName: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchment },
  pairType: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted, textAlign: 'center' },
  stepRow: { flexDirection: 'row', gap: 10 },
  stepNum: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 23, color: colors.gold, width: 16 },
});
