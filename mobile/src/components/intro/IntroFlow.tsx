import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Keyboard, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useIsFocused, type Href } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { ErrorLine } from '@/components/ErrorLine';
import { FadeIn } from '@/components/FadeIn';
import { Glow } from '@/components/Glow';
import { GoldButton } from '@/components/GoldButton';
import { LampArt } from '@/components/LampArt';
import { LensIcon } from '@/components/Lens';
import { Pressable } from '@/components/Pressable';
import { IntroDial, type DateParts } from '@/components/intro/IntroDial';
import { IntroGlass } from '@/components/intro/IntroGlass';
import { PlaceSearch } from '@/components/intro/PlaceSearch';
import { RowField, RowGroup } from '@/components/intro/RowField';
import { ChartRequestError, requestBirthPreview, requestChart, type BirthProfile, type ChartResult, type PlaceSuggestion } from '@/lib/api';
import { curlyQuotes, firstSentence, zoneName } from '@/lib/copyText';
import { isFirstIntroduction } from '@/lib/firstTime';
import { warn } from '@/lib/haptics';
import {
  clockAngle, dialSpot, engraving, GLASS, isGlass, isTooYoung, lampSpot, sceneAfter, sceneBefore, stepOf, sunLongitude, toDateString,
  toTimeString, type Scene,
} from '@/lib/intro';
import { EASE, useReduceMotion } from '@/lib/motion';
import { SIGN_LINE } from '@/lib/opener';
import type { BirthPreview } from '@/lib/previewTypes';
import { heroSize } from '@/lib/signalHero';
import { longitudeOf } from '@/lib/sigil';
import { trackAction } from '@/lib/track';
import { useChartData } from '@/lib/useChartData';
import { useCoachStore } from '@/store/useCoachStore';
import { useJourneyStore } from '@/store/useJourneyStore';
import { useT3DStore } from '@/store/useT3DStore';
import { colors, fonts, guidance, space } from '@/theme/tokens';

/** Where the wheels stand before anyone has touched them. Never saved unless a wheel is turned. */
const DATE_START = new Date(1990, 0, 1, 12, 0);
const TIME_START = new Date(2000, 0, 1, 12, 0);
const EARLIEST = new Date(1900, 0, 1);
/** The iPhone's wheels are always this tall; a shorter window shows the middle of them and leaves more room for the dial. */
const WHEELS = 216;
const WINDOW = 162;
/** The least time the light circles the rim, so a fast answer does not feel like a glitch. */
const SETTLE_MS = 1100;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const TITLE: Record<Exclude<Scene, 'vehicle' | 'road' | 'stoplight'>, string> = {
  date: 'When were you born?',
  look: 'Two parts of you, already.',
  name: 'What is your name?',
  time: 'What time were you born?',
  place: 'Where were you born?',
  set: 'Setting your chart',
  triad: 'This is your Triad',
};

interface Props {
  /** The very first screen of the app: the logo, the headline and the birth date. */
  welcome?: boolean;
  /** A birth date already given, by an invite. */
  startDate?: string;
}

/** The first launch, and later the way to edit birth details. One dial stays on screen from the first second to the last. */
export function IntroFlow({ welcome = false, startDate }: Props) {
  const stored = useT3DStore((s) => s.profile);
  const storedChart = useT3DStore((s) => s.chart);
  const setChart = useT3DStore((s) => s.setChart);
  // Starting from the welcome screen is always a fresh start, even when it is only being previewed.
  const [saved] = useState(() => (welcome || startDate ? null : stored));
  const dateKnown = !welcome;
  const reduce = useReduceMotion();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [today] = useState(() => new Date());

  const [scene, setScene] = useState<Scene>(dateKnown ? 'name' : 'date');
  const [birthDate, setBirthDate] = useState<Date | null>(() => {
    const from = saved?.birthDate ?? startDate;
    return from && /^\d{4}-\d{2}-\d{2}$/.test(from) ? new Date(`${from}T12:00:00`) : null;
  });
  const [firstName, setFirstName] = useState(saved?.firstName ?? '');
  const [middleName, setMiddleName] = useState(saved?.middleName ?? '');
  const [lastName, setLastName] = useState(saved?.lastName ?? '');
  const [timeKnown, setTimeKnown] = useState(saved?.birthTimeKnown ?? true);
  const [birthTime, setBirthTime] = useState<Date | null>(saved && saved.birthTimeKnown !== false ? new Date(`2000-01-01T${saved.birthTime}:00`) : null);
  const [place, setPlace] = useState<PlaceSuggestion | null>(() => savedPlace(saved));
  const [placeText, setPlaceText] = useState(() => savedPlace(saved)?.label ?? '');

  const [preview, setPreview] = useState<BirthPreview | null>(null);
  const [parts, setParts] = useState<DateParts | null>(() => (saved && storedChart
    ? { lifePath: storedChart.numerology.lifePath, sunLongitude: longitudeOf(storedChart.astrology.tropicalSun) } : null));
  const [chart, setNewChart] = useState<ChartResult | null>(null);
  // Asked for as soon as the chart exists, so the centers can light the moment the glass opens.
  useChartData(chart?.leadId);
  const [notice, setNotice] = useState<'sent' | 'failed' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setErrorText] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [leaving, setLeaving] = useState(false);

  const fail = useCallback((text: string) => { warn(); setErrorText(text); setShake((n) => n + 1); }, []);
  const go = useCallback((next: Scene) => { Keyboard.dismiss(); setErrorText(null); setScene(next); }, []);

  // ── The two parts a birth date gives on its own ──
  const look = useCallback(async (date: Date): Promise<BirthPreview> => {
    const p = await requestBirthPreview(toDateString(date));
    setPreview(p);
    setParts({ lifePath: p.lifePath.number, sunLongitude: sunLongitude(p.sun.sign, p.sun.degree) });
    return p;
  }, []);
  // An invite already gave the date, so its parts land as soon as they are known. If that fails, nothing is lost.
  useEffect(() => { if (startDate && birthDate) look(birthDate).catch(() => undefined); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function onDate() {
    if (!birthDate) return;
    if (isTooYoung(birthDate, today)) { fail('T3D is for people 13 and older, so we can’t create a profile for this birth date.'); return; }
    if (dateKnown) {
      look(birthDate).catch(() => undefined);
      go(sceneAfter('date', true));
      return;
    }
    setBusy(true);
    setErrorText(null);
    try {
      await look(birthDate);
      go('look');
    } catch (e) {
      fail(e instanceof ChartRequestError ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function onName() {
    if (!firstName.trim() || !lastName.trim()) { fail(firstName.trim() ? 'Please enter your last name.' : 'Please enter your first name.'); return; }
    go(sceneAfter('name', dateKnown));
  }

  async function onPlace(chosen: PlaceSuggestion) {
    if (!birthDate) { go('date'); return; }
    setPlace(chosen);
    setPlaceText(chosen.label);
    setNewChart(null);
    go('set');
    const profile: BirthProfile = {
      firstName: firstName.trim(),
      middleName: middleName.trim() || undefined,
      lastName: lastName.trim(),
      // Someone editing their chart may already have given an address. Sending it keeps the new calculation on the same record.
      email: saved?.email?.trim().toLowerCase() || undefined,
      emailOptIn: saved?.emailOptIn ?? false,
      birthDate: toDateString(birthDate),
      birthTime: timeKnown && birthTime ? toTimeString(birthTime) : '12:00',
      birthTimeKnown: timeKnown && birthTime !== null,
      city: chosen.city,
      state: chosen.region ?? undefined,
      country: chosen.country,
      placeLabel: chosen.label,
      latitude: chosen.latitude,
      longitude: chosen.longitude,
      timezone: chosen.timezone,
    };
    try {
      const [{ chart: made, optInCode }] = await Promise.all([requestChart(profile), wait(reduce ? 0 : SETTLE_MS)]);
      const firstTime = isFirstIntroduction(useT3DStore.getState().chart !== null, saved ? undefined : profile.birthDate);
      setChart(profile, made);
      if (firstTime) {
        // A new start always lands on Today with its first hint and the first-week card.
        useCoachStore.getState().replay();
        useJourneyStore.getState().clearAll();
      }
      setNotice(profile.email && profile.emailOptIn && (optInCode === 'sent' || optInCode === 'failed') ? optInCode : null);
      setNewChart(made);
    } catch (e) {
      setScene('place');
      fail(e instanceof ChartRequestError ? e.message : 'Something went wrong. Please try again.');
    }
  }

  const onSet = useCallback(() => {
    trackAction('reveal_seen');
    setScene(saved ? 'triad' : 'vehicle');
  }, [saved]);

  function nextGlass() {
    const at = GLASS.indexOf(scene as (typeof GLASS)[number]);
    setScene(GLASS[at + 1] ?? 'triad');
  }

  function finish() {
    if (notice) { router.replace({ pathname: '/keep-chart', params: { code: notice } } as unknown as Href); return; }
    if (reduce) { router.replace('/today'); return; }
    setLeaving(true);
    setTimeout(() => router.replace('/today'), 780);
  }

  // ── Room for the dial: whatever the words and the keyboard leave ──
  const [panel, setPanel] = useState(330);
  const [keys, setKeys] = useState(0);
  const lift = useSharedValue(0);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardWillShow', (e) => {
      const h = Math.max(0, e.endCoordinates.height - insets.bottom);
      setKeys(h);
      lift.value = withTiming(-h, { duration: e.duration || 250, easing: EASE });
    });
    const hide = Keyboard.addListener('keyboardWillHide', (e) => {
      setKeys(0);
      lift.value = withTiming(0, { duration: e.duration || 250, easing: EASE });
    });
    return () => { show.remove(); hide.remove(); };
  }, [insets.bottom, lift]);
  const lifted = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));

  const top = insets.top + 4;
  const onGlass = isGlass(scene);
  const spot = leaving
    ? lampSpot(width)
    // Under the glass the dial waits where the last scene will need it, so the glass closes back into its gem.
    : dialSpot(width, top, height - top - keys - panel - insets.bottom);
  const maxPanel = height - top - keys - insets.bottom - 96;

  // ── Said aloud: the scenes change in place, so nothing else tells a screen reader that the page is new ──
  const step = stepOf(scene, dateKnown);
  const heading = scene === 'date' && welcome ? 'Your vehicle, your road, your timing.'
    : onGlass ? null
    : scene === 'set' && chart ? 'Your chart is ready.'
    : `${TITLE[scene as keyof typeof TITLE]}${step ? ` Step ${step.at} of ${step.of}.` : ''}`;
  const spoken = useRef(heading);
  useEffect(() => {
    // Not on arrival: a screen reader reads a screen it has just arrived at by itself.
    if (spoken.current === heading) return;
    spoken.current = heading;
    if (heading) AccessibilityInfo.announceForAccessibility(heading);
  }, [heading]);

  const back = sceneBefore(scene, dateKnown);
  const canLeave = !back && !onGlass && scene !== 'set' && scene !== 'triad' && router.canGoBack();
  const engraved = useMemo(() => engraving(firstName, middleName, lastName), [firstName, middleName, lastName]);
  const first = firstName.trim();

  const body: ReactNode = scene === 'date' ? (
    <>
      <Title large={welcome}>{welcome ? 'Your vehicle, your road, your timing.' : TITLE.date}</Title>
      {welcome ? <Text style={styles.voice}>Start with the day you were born.</Text> : null}
      <View style={styles.window}>
        <DateTimePicker
          value={birthDate ?? DATE_START} mode="date" display="spinner" themeVariant="dark" style={styles.wheels}
          minimumDate={EARLIEST} maximumDate={today} accessibilityLabel="Birth date"
          onValueChange={(_e: unknown, d: Date) => { setBirthDate(d); setErrorText(null); }}
        />
      </View>
      {error ? <ErrorLine text={error} signal={shake} /> : null}
      <GoldButton label={!birthDate ? 'Turn the wheels to choose' : welcome ? 'See my first look' : 'Continue'} onPress={onDate} loading={busy} disabled={!birthDate} />
      {welcome ? <Fine>Nothing is saved at this step. For people 13 and older. <PrivacyLink /></Fine> : null}
    </>
  ) : scene === 'look' && preview ? (
    <>
      <Title>{TITLE.look}</Title>
      <Fact lens="road" title={`Life Path ${preview.lifePath.number}, ${preview.lifePath.name}`} line={firstSentence(preview.lifePath.plain)[0]} />
      <Fact lens="stoplight" title={`Sun in ${preview.sun.sign}`}
        line={preview.sun.cusp ? 'The Sun changed sign around your birthday, so your birth time will confirm this one.' : SIGN_LINE[preview.sun.sign] ?? ''} />
      <Text style={styles.lede}>Your name, time and place set the rest.</Text>
      <GoldButton label="Finish my chart" onPress={() => go('name')} />
    </>
  ) : scene === 'name' ? (
    <>
      <Title>{TITLE.name}</Title>
      {keys ? null : <Text style={styles.lede}>Use your full birth name. Numerology reads every letter.</Text>}
      <RowGroup>
        <RowField label="First" value={firstName} onChangeText={(t) => { setFirstName(t); setErrorText(null); }}
          autoCapitalize="words" autoComplete="given-name" textContentType="givenName" autoCorrect={false} spellCheck={false} returnKeyType="done" />
        <RowField label="Middle" rule value={middleName} onChangeText={setMiddleName} placeholder="If you have one"
          autoCapitalize="words" autoComplete="additional-name" textContentType="middleName" autoCorrect={false} spellCheck={false} returnKeyType="done" />
        <RowField label="Last" rule value={lastName} onChangeText={(t) => { setLastName(t); setErrorText(null); }}
          autoCapitalize="words" autoComplete="family-name" textContentType="familyName" autoCorrect={false} spellCheck={false} returnKeyType="done" />
      </RowGroup>
      {error ? <ErrorLine text={error} signal={shake} /> : null}
      <GoldButton label="Continue" onPress={onName} />
      {keys ? null : (
        <Fine>
          Your details are saved on this phone and our server so your readings load. You can delete them any time. T3D is for
          self-understanding and entertainment. It does not predict events and is not medical, legal or financial advice. <PrivacyLink />
        </Fine>
      )}
    </>
  ) : scene === 'time' ? (
    <>
      <Title>{TITLE.time}</Title>
      <Text style={styles.lede}>
        {timeKnown
          ? 'It sets your Rising sign. It’s on most birth certificates.'
          : 'We’ll use 12:00 noon. Your Rising sign and some Human Design details can be off, so add your time later if you find it.'}
      </Text>
      {timeKnown ? (
        <View style={styles.window}>
          <DateTimePicker
            value={birthTime ?? TIME_START} mode="time" display="spinner" themeVariant="dark" style={styles.wheels} accessibilityLabel="Birth time"
            onValueChange={(_e: unknown, d: Date) => setBirthTime(d)}
          />
        </View>
      ) : null}
      <GoldButton label={timeKnown && !birthTime ? 'Turn the wheels to choose' : 'Continue'} onPress={() => go('place')} disabled={timeKnown && !birthTime} />
      <Quiet label={timeKnown ? 'I don’t know my birth time' : 'I know my birth time'} onPress={() => setTimeKnown(!timeKnown)} />
    </>
  ) : scene === 'place' && birthDate ? (
    <>
      <Title>{TITLE.place}</Title>
      {keys ? null : <Text style={styles.lede}>Type a city and choose it. That sets the time zone too.</Text>}
      {error ? <ErrorLine text={error} signal={shake} /> : null}
      {place && placeText === place.label ? (
        <>
          <RowGroup><RowField label="City" value={placeText} onChangeText={setPlaceText} autoCorrect={false} spellCheck={false} selectTextOnFocus /></RowGroup>
          <Text style={styles.zone}>{zoneName(place.timezone)}{place.utcOffset ? `, ${place.utcOffset}` : ''}</Text>
          <GoldButton label="Set my chart" onPress={() => void onPlace(place)} />
        </>
      ) : (
        <PlaceSearch text={placeText} onText={(t) => { setPlaceText(t); setErrorText(null); }} birthDate={toDateString(birthDate)} onChoose={(p) => void onPlace(p)} />
      )}
    </>
  ) : scene === 'set' ? (
    <View style={styles.centered}>
      <Title center>{TITLE.set}</Title>
      <Text style={[styles.voice, styles.center]}>{timeKnown ? 'The sky at the minute you were born.' : 'The sky on the day you were born.'}</Text>
    </View>
  ) : (
    // The three readings lie over this one, so it is already here when the glass closes.
    <View style={styles.centered}>
      <Title center>{first ? `${first},${first.length > 9 ? '\n' : ' '}this is your Triad` : TITLE.triad}</Title>
      {chart ? (
        <Text style={[styles.lede, styles.center]}>
          {chart.humanDesign.type}. Life Path {chart.numerology.lifePath}. Sun in {chart.astrology.tropicalSun.sign}.
          {timeKnown ? '' : ' Add your birth time later to reveal your Rising sign.'}
        </Text>
      ) : null}
      <View style={styles.buttons}>
        <GoldButton label="See my day" onPress={finish} disabled={leaving} />
        <Quiet label="Share my Triad card" onPress={() => router.push({ pathname: '/share-card', params: { kind: 'profile' } })} />
      </View>
    </View>
  );

  const sceneKey = onGlass ? 'triad' : scene;
  return (
    <View style={styles.root}>
      <Glow color={colors.purple} opacity={0.9} style={styles.glow} />
      <IntroDial
        spot={spot} width={width} logo={welcome && scene === 'date'} parts={welcome && scene === 'date' ? null : parts}
        engraved={scene === 'date' && welcome ? null : scene === 'look' ? null : engraved}
        clock={scene === 'time' && timeKnown ? clockAngle((birthTime ?? TIME_START).getHours(), (birthTime ?? TIME_START).getMinutes()) : null}
        waiting={scene === 'set' && !chart} chart={chart} birthTimeKnown={timeKnown && birthTime !== null} onSet={onSet}
        leaving={leaving} reduce={reduce} focused={focused}
      />

      <Animated.View style={[styles.panel, { paddingBottom: insets.bottom + space.sm }, lifted]} pointerEvents={onGlass || leaving ? 'none' : 'box-none'}
        accessibilityElementsHidden={onGlass} importantForAccessibility={onGlass ? 'no-hide-descendants' : 'auto'}>
        <PanelFade />
        {leaving ? null : (
          <ScrollView
            style={{ flexGrow: 0, maxHeight: maxPanel }} bounces={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
            onContentSizeChange={(_w, h) => setPanel(Math.min(h, maxPanel) + space.sm)}
          >
            <FadeIn key={sceneKey} delay={110}><View style={styles.scene}>{body}</View></FadeIn>
          </ScrollView>
        )}
      </Animated.View>

      <IntroGlass
        lens={onGlass ? scene : null} onLens={setScene} onNext={nextGlass} width={width} height={height} gemY={spot.centerY} reduce={reduce}
        roadLine={preview ? firstSentence(preview.lifePath.plain)[0] : undefined}
      />

      {leaving ? <DarkLamp width={width} /> : null}

      {back || canLeave ? (
        <View style={[styles.back, { top: insets.top }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => { if (back) go(back); else router.back(); }} style={styles.backTouch}>
            <Svg width={12} height={20} viewBox="0 0 12 20"><Path d="M10 2L2 10L10 18" fill="none" stroke={colors.parchment} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

/** The place already saved for someone who is editing, ready to be used again without searching. */
function savedPlace(p: BirthProfile | null): PlaceSuggestion | null {
  if (!p || typeof p.latitude !== 'number' || typeof p.longitude !== 'number' || !p.timezone) return null;
  const label = p.placeLabel ?? [p.city, p.state, p.country].filter(Boolean).join(', ');
  return { label, city: p.city, region: p.state ?? null, country: p.country, latitude: p.latitude, longitude: p.longitude, timezone: p.timezone, utcOffset: null };
}

function Title({ children, large = false, center = false }: { children: ReactNode; large?: boolean; center?: boolean }) {
  // A question stays on one line, a little smaller if it has to be. Only the headline and the last screen may take two.
  const one = !large && !center;
  return (
    <Text
      accessibilityRole="header" maxFontSizeMultiplier={1.15} numberOfLines={one ? 1 : undefined} adjustsFontSizeToFit={one} minimumFontScale={0.75}
      style={[styles.title, large && styles.titleLarge, center && styles.center]}
    >
      {children}
    </Text>
  );
}

function Fact({ lens, title, line }: { lens: 'road' | 'stoplight'; title: string; line: string }) {
  return (
    <View accessible accessibilityLabel={`${title}. ${line}`} style={styles.fact}>
      <View style={styles.factIcon}><LensIcon lens={lens} size={15} /></View>
      <View style={styles.factText}>
        <Text style={styles.factTitle}>{title}</Text>
        <Text style={styles.factLine}>{curlyQuotes(line)}</Text>
      </View>
    </View>
  );
}

function Fine({ children }: { children: ReactNode }) {
  return <Text style={styles.fine}>{children}</Text>;
}

function Quiet({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.quiet}>
      <Text style={styles.quietText}>{label}</Text>
    </Pressable>
  );
}

/** A quiet text link, not gold: gold is kept for the button that moves the person forward. */
function PrivacyLink() {
  return (
    <Text accessibilityRole="link" accessibilityLabel="Read our privacy policy" style={styles.link}
      onPress={() => { void WebBrowser.openBrowserAsync('https://www.3dimensions.guide/privacy'); }}>
      Privacy policy
    </Text>
  );
}

/** The words sit on the page's own black, which fades in above them so the dial never ends in a hard line. */
function PanelFade() {
  const id = `pf${useId().replace(/\W/g, '')}`;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={styles.fade}>
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.obsidian} stopOpacity={0} />
              <Stop offset="1" stopColor={colors.obsidian} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
      </View>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.obsidian }]} />
    </View>
  );
}

/** Today's lamp, still dark, fading in exactly where the dial has come to rest. Today opens on the same picture and lights it. */
function DarkLamp({ width }: { width: number }) {
  const on = useSharedValue(0);
  useEffect(() => { on.value = withTiming(1, { duration: 420, easing: EASE }); }, [on]);
  const style = useAnimatedStyle(() => ({ opacity: Math.max(0, on.value * 1.6 - 0.6) }));
  return (
    <Animated.View pointerEvents="none" style={[styles.lamp, style]}>
      <LampArt state={null} height={heroSize(width).artHeight} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.obsidian, overflow: 'hidden' },
  glow: { height: 460 },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  fade: { position: 'absolute', left: 0, right: 0, top: -36, height: 37 },
  scene: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.md },
  title: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 28, lineHeight: 35, color: colors.parchment },
  titleLarge: { fontSize: 32, lineHeight: 39 },
  center: { textAlign: 'center' },
  centered: { gap: space.md, paddingBottom: space.sm },
  voice: { ...guidance, marginTop: -space.sm },
  lede: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted, marginTop: -space.sm },
  zone: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted, marginTop: -space.xs },
  window: { height: WINDOW, overflow: 'hidden', justifyContent: 'center' },
  wheels: { alignSelf: 'stretch', height: WHEELS, marginVertical: (WINDOW - WHEELS) / 2 },
  fact: { flexDirection: 'row', gap: space.sm + 4 },
  factIcon: { paddingTop: 8 },
  factText: { flex: 1, gap: 2 },
  factTitle: { fontFamily: fonts.display, fontVariant: ['lining-nums'], fontSize: 22, lineHeight: 29, color: colors.parchment },
  factLine: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.parchmentMuted },
  fine: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.parchmentMuted },
  link: { fontFamily: fonts.bodyMedium, color: colors.parchmentMuted, textDecorationLine: 'underline' },
  buttons: { gap: space.xs, paddingTop: space.md, alignSelf: 'stretch' },
  quiet: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: -space.xs },
  quietText: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.parchmentMuted },
  lamp: { position: 'absolute', left: 0, right: 0, top: 0 },
  back: { position: 'absolute', left: space.sm },
  backTouch: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
