'use client';

/**
 * T3D Calculator Form — Design Polish · Surgical Upgrade
 *
 * UPGRADE 5 changes applied:
 *   — Step Indicator: thin 3-segment horizontal line, active = Amber Gold #E5A93C
 *   — Input Fields: underline-only (border-bottom), border-radius: 0
 *   — Primary CTA: crimson #991B1B → parchment hover, 11px DM Sans ALL CAPS
 *   — All fonts: DM Sans
 *
 * No changes to calculation logic, API calls, or store.
 */

import { isUnderMinimumAge, UNDER_AGE_MESSAGE } from '@/lib/ageGate';
import { rememberFirstTouch } from '@/lib/firstTouch';
import { track } from '@/lib/analytics';
import { isValidElement, useState, useEffect, useRef, useCallback } from 'react';
import { useT3DStore } from '@/store/useT3DStore';
import ErrorText from '@/components/ErrorText';

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface FormState {
  firstName:   string;
  middleName:  string;
  lastName:    string;
  birthMonth:  string;
  birthDay:    string;
  birthYear:   string;
  birthHour:   string;
  birthMinute: string;
  birthPeriod: 'AM' | 'PM';
  city:        string;
  state:       string;
  country:     string;
  /**
   * Where the picked place actually is, when one was picked from Google's list.
   *
   * Google knows this exactly; without it the server has to search for the name in a different
   * database, and "Harbor City, United States" finds Benton Harbor, Michigan. Null whenever the
   * city was typed by hand, or edited after being picked, or Google could not load — the only
   * cases that still need searching for.
   */
  placeAt:     { latitude: number; longitude: number } | null;
}

/** One place the lookup offers back, for a city that was typed rather than picked. */
interface PlaceOption {
  label:     string;
  latitude:  number;
  longitude: number;
  timezone:  string;
  /** "UTC−8" at the birth date, which is what makes a wrong place obvious on sight. */
  utcOffset: string | null;
}

type FKey    = keyof FormState;
type Errors  = Partial<Record<FKey, string>>;
type Touched = Partial<Record<FKey, boolean>>;

declare global { interface Window { google: any; initT3DAutocomplete?: () => void; } }

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const MONTHS   = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const HOURS    = ['1','2','3','4','5','6','7','8','9','10','11','12'];
const MINUTES  = Array.from({ length: 60 }, (_, i) => String(i).padStart(2,'0'));
const YEAR_NOW = new Date().getFullYear();
const YEARS    = Array.from({ length: YEAR_NOW - 1919 }, (_, i) => String(YEAR_NOW - i));

function daysInMonth(m: string, y: string) {
  if (!m || !y) return 31;
  return new Date(parseInt(y), parseInt(m), 0).getDate();
}

const INIT: FormState = {
  firstName: '', middleName: '', lastName: '',
  birthMonth: '', birthDay: '', birthYear: '',
  birthHour: '', birthMinute: '00', birthPeriod: 'AM',
  city: '', state: '', country: '', placeAt: null,
};

const STEP_FIELDS: Record<number, FKey[]> = {
  1: ['firstName', 'lastName'],
  2: ['birthMonth', 'birthDay', 'birthYear', 'city', 'country'],
};

// ─── VALIDATION ───────────────────────────────────────────────────────────────
function validateField(field: FKey, s: FormState): string {
  const v = s[field];
  switch (field) {
    case 'firstName':  return typeof v === 'string' && v.trim() ? '' : 'Please enter your first name.';
    case 'lastName':   return typeof v === 'string' && v.trim() ? '' : 'Please enter your last name.';
    case 'birthMonth': return typeof v === 'string' && v ? '' : 'Please choose the month.';
    case 'birthDay':   return typeof v === 'string' && v ? '' : 'Please choose the day.';
    case 'birthYear': {
      if (typeof v !== 'string' || !v) return 'Please choose the year.';
      if (s.birthMonth && s.birthDay && isUnderMinimumAge(buildDate(s.birthMonth, s.birthDay, v))) {
        return UNDER_AGE_MESSAGE;
      }
      return '';
    }
    case 'city':    return typeof v === 'string' && v.trim() ? '' : 'Please enter the city you were born in.';
    case 'country': return typeof v === 'string' && v.trim() ? '' : 'Please enter the country.';
    default: return '';
  }
}

function buildDate(m: string, d: string, y: string) {
  if (!m || !d || !y) return '';
  return `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
}
function buildTime(h: string, min: string, period: 'AM' | 'PM') {
  if (!h || !min) return '';
  let hr = parseInt(h,10);
  if (period === 'AM' && hr === 12) hr = 0;
  if (period === 'PM' && hr !== 12) hr += 12;
  return `${String(hr).padStart(2,'0')}:${min}`;
}

// ─── UPGRADE 5 — STEP INDICATOR (thin 3-segment line) ────────────────────────
function StepBar({ step }: { step: number }) {
  return (
    <div style={{ marginBottom: 40 }}>
      {/* Segment track */}
      <div className="t3d-step-track">
        {[1,2,3].map(n => (
          <div
            key={n}
            className={`t3d-step-seg ${step === n ? 'active' : step > n ? 'done' : ''}`}
          />
        ))}
      </div>
      {/* Labels below segments */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        {[
          { n: 1, label: 'IDENTITY'    },
          { n: 2, label: 'COORDINATES' },
          { n: 3, label: 'CHECK'       },
        ].map(s => (
          <span key={s.n} className="t3d-label" style={{
            color: step === s.n ? 'var(--parchment)' : step > s.n ? 'var(--amber)' : 'var(--parchment-40)',
          }}>
            {step > s.n ? '✓ ' : ''}{s.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── UPGRADE 5 — UNDERLINE INPUT ─────────────────────────────────────────────
function UInput({
  id, name, type = 'text', placeholder, value, error, touched,
  onChange, onBlur, inputRef,
}: {
  id: string; name: string; type?: string; placeholder?: string;
  value: string; error?: string; touched?: boolean;
  onChange: (v: string) => void; onBlur: () => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}) {
  const hasErr = touched && error;
  const isOk   = touched && !error && value.trim().length > 0;
  return (
    <input
      ref={inputRef as React.RefObject<HTMLInputElement>}
      id={id} name={name} type={type} placeholder={placeholder} value={value}
      autoComplete="off"
      aria-invalid={!!hasErr}
      aria-describedby={hasErr ? `${id}-err` : undefined}
      onChange={e => onChange(e.target.value)}
      onBlur={onBlur}
      className={`t3d-input ${hasErr ? 'error' : isOk ? 'valid' : ''}`}
    />
  );
}

// ─── UPGRADE 5 — UNDERLINE SELECT ────────────────────────────────────────────
function USelect({
  id, name, value, error, touched, placeholder, options, onChange, onBlur,
}: {
  id: string; name: string; value: string;
  error?: string; touched?: boolean; placeholder: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void; onBlur: () => void;
}) {
  const hasErr = touched && error;
  const isOk   = touched && !error && value !== '';
  return (
    <select
      id={id} name={name} value={value}
      aria-label={placeholder}
      aria-invalid={!!hasErr}
      aria-describedby={hasErr ? `${id}-err` : undefined}
      onChange={e => onChange(e.target.value)}
      onBlur={onBlur}
      className={`t3d-select ${hasErr ? 'error' : isOk ? 'valid' : ''}`}
      style={{ color: value ? 'var(--parchment)' : 'var(--parchment-40)' }}
    >
      <option value="" disabled style={{ background: '#18181B' }}>{placeholder}</option>
      {options.map(o => <option key={o.value} value={o.value} style={{ background: '#18181B' }}>{o.label}</option>)}
    </select>
  );
}

// ─── FIELD WRAPPER ────────────────────────────────────────────────────────────
function Field({ label, note, error, touched, children }: {
  label: string; note?: string; error?: string; touched?: boolean; children: React.ReactNode;
}) {
  const hasErr = touched && error;
  // The label and the message belong to the box inside, so a screen reader says them with it.
  const id = isValidElement<{ id?: string }>(children) ? children.props.id : undefined;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && <label htmlFor={id} className="t3d-label" style={{ color: 'var(--parchment-40)' }}>
        {label}
        {note && <span style={{ color: 'var(--parchment-40)', textTransform: 'none', fontSize: 10, letterSpacing: '0.05em', marginLeft: 6 }}>{note}</span>}
      </label>}
      {children}
      {hasErr && <ErrorText id={id ? `${id}-err` : undefined}>{error}</ErrorText>}
    </div>
  );
}

// ─── LOADING ANIMATION ────────────────────────────────────────────────────────
function LoadingScreen() {
  const [phase, setPhase] = useState(0);
  const labels = [
    'Reading personality epoch…',
    'Calculating design epoch…',
    'Mapping gate activations…',
    'Computing Pythagorean values…',
    'Reading planetary positions…',
  ];
  useEffect(() => {
    const t = setInterval(() => setPhase(p => (p + 1) % labels.length), 1600);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'64px 0', textAlign:'center', gap:28 }}>
      <svg viewBox="0 0 200 200" width={140} height={140} aria-hidden>
        <g style={{ transformOrigin:'100px 100px', animation:'spin 48s linear infinite' }}>
          <circle cx="100" cy="100" r="90" stroke="rgba(229,169,60,0.2)" strokeWidth="1" strokeDasharray="3 8" fill="none" />
        </g>
        <g style={{ transformOrigin:'100px 100px', animation:'spinRev 28s linear infinite' }}>
          <circle cx="100" cy="100" r="68" stroke="var(--crimson)" strokeWidth="0.8" strokeDasharray="6 12" fill="none" opacity="0.6" />
        </g>
        <g style={{ transformOrigin:'100px 100px', animation:'spin 18s linear infinite' }}>
          <circle cx="100" cy="100" r="46" stroke="rgba(245,245,243,0.1)" strokeWidth="1" strokeDasharray="2 6" fill="none" />
        </g>
        <g style={{ transformOrigin:'100px 100px', animation:'pulse 2.5s ease-in-out infinite' }}>
          <polygon points="100,36 108,100 100,88 92,100" fill="var(--parchment)" opacity="0.9" />
          <polygon points="100,164 108,100 100,112 92,100" fill="rgba(245,245,243,0.25)" />
        </g>
        <circle cx="100" cy="20"  r="4" fill="var(--amber)"   style={{ filter:'drop-shadow(0 0 5px #E5A93C)' }} />
        <circle cx="22"  cy="138" r="4" fill="var(--emerald)" style={{ filter:'drop-shadow(0 0 5px #1F8A4D)' }} />
        <circle cx="178" cy="138" r="4" fill="var(--crimson)" style={{ filter:'drop-shadow(0 0 5px #991B1B)' }} />
        <circle cx="100" cy="100" r="7" fill="#0D0D0E" stroke="var(--crimson)" strokeWidth="1.5" />
      </svg>

      <div>
        <p style={{ fontFamily:"'Playfair Display',serif", fontSize:'1.4rem', fontWeight:400, color:'var(--parchment)', marginBottom:8 }}>
          Reading your coordinates
        </p>
        <p className="t3d-label" style={{ color:'var(--crimson)', minHeight:'1.4em' }}>
          {labels[phase]}
        </p>
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function CalculatorForm() {
  const {
    results, isCalculating, calculationError,
    currentStep, setCurrentStep, setIsCalculating, setError, setResults,
  } = useT3DStore();

  const [data,    setData]    = useState<FormState>(INIT);
  const [errors,  setErrors]  = useState<Errors>({});
  const [touched, setTouched] = useState<Touched>({});
  const [dir,     setDir]     = useState<'fwd'|'back'>('fwd');
  const [animKey, setAnimKey] = useState(0);

  const cityRef    = useRef<HTMLInputElement>(null);
  const placesInit = useRef(false);

  // Confirming a city that was typed rather than picked from Google's list. See confirmPlace().
  const [placeOptions, setPlaceOptions] = useState<PlaceOption[] | null>(null);
  const [placeBusy,    setPlaceBusy]    = useState(false);
  const [placeNote,    setPlaceNote]    = useState<string | null>(null);
  /**
   * Whether that note is a dead end or just a warning.
   *
   * A place nobody can find, or one the person says is none of the options, has to be changed
   * before going on — sending it anyway only fails later, further from the field that fixes it.
   * A lookup that is merely unavailable is different: that is our problem, not theirs, and must
   * not stop them.
   */
  const [placeBlocked, setPlaceBlocked] = useState(false);

  const validate = useCallback((field: FKey, state: FormState) => {
    const msg = validateField(field, state);
    setErrors(e => ({ ...e, [field]: msg || undefined }));
  }, []);

  function set<K extends FKey>(field: K, value: FormState[K]) {
    setData(prev => {
      const next = { ...prev, [field]: value };
      // Editing the place by hand abandons the coordinates that came with the picked one. They
      // belong to a place that is no longer what the box says, and sending them would calculate
      // a chart for somewhere the person did not type.
      if (field === 'city' || field === 'state' || field === 'country') {
        next.placeAt = null;
        // The answer belonged to the old spelling, so it is no longer an answer.
        setPlaceOptions(null);
        setPlaceNote(null);
        setPlaceBlocked(false);
      }
      if (touched[field]) validate(field, next);
      if ((field === 'birthMonth' || field === 'birthDay') && touched.birthYear) validate('birthYear', next);
      return next;
    });
  }
  function touch(field: FKey) {
    setTouched(t => ({ ...t, [field]: true }));
    validate(field, data);
  }
  // For dropdowns: mark touched and check the NEW value, not the one from before the pick,
  // so a valid choice never flashes a "Select..." error.
  function pick<K extends FKey>(field: K, value: FormState[K]) {
    setTouched(t => ({ ...t, [field]: true }));
    setData(prev => {
      const next = { ...prev, [field]: value };
      validate(field, next);
      if ((field === 'birthMonth' || field === 'birthDay') && touched.birthYear) validate('birthYear', next);
      return next;
    });
  }

  // Google Places autocomplete
  const initAC = useCallback(() => {
    if (placesInit.current || !cityRef.current || !window.google?.maps?.places) return;
    placesInit.current = true;
    const ac = new window.google.maps.places.Autocomplete(cityRef.current, {
      // geometry is the whole point: it is where the place is. Taking only the name and letting
      // the server search for it again is how a birth in Harbor City, California became one in
      // Benton Harbor, Michigan.
      //
      // 'geocode' rather than '(cities)' or '(regions)', because a great many people are born
      // somewhere that is neither. Harbor City is a neighborhood of Los Angeles, as are Brooklyn
      // and Hollywood of theirs, and both of those filters leave neighborhoods out — then offer
      // the nearest name that does fit. Typing "Harbor City" was answered with "Harbor Springs
      // MI" and "Havneby, Denmark": two real places, neither of them the one being typed, and
      // nothing to say so.
      //
      // 'geocode' covers everywhere with a position rather than everywhere of a certain rank, and
      // excludes businesses. What it cannot do is guarantee the place is listed at all, which is
      // why nothing here depends on it: a city that cannot be picked is typed, and confirmPlace()
      // asks GeoNames, which does know Harbor City, California.
      types: ['geocode'], fields: ['address_components','name','geometry.location'],
    });
    ac.addListener('place_changed', () => {
      const place = ac.getPlace();
      const comp = (type: string): string | undefined =>
        place.address_components?.find((c: any) => c.types.includes(type))?.long_name;

      // The most specific real place name, rather than whatever the suggestion was called.
      // 'geocode' also offers roads and landmarks — "Harbor Boulevard Guest Drop-off & Pick-up"
      // came back for "Harbor"— and picking one must not write that into somebody's report as
      // their birthplace. Its components still name the neighbourhood or town it stands in, so
      // the coordinates stay exactly where they were and only the label is made sensible.
      const city = comp('neighborhood') ?? comp('sublocality') ?? comp('locality') ?? place.name ?? '';
      const country = comp('country') ?? '';
      const stateComp = comp('administrative_area_level_1') ?? '';
      const lat = place.geometry?.location?.lat?.();
      const lng = place.geometry?.location?.lng?.();
      const placeAt = typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)
        ? { latitude: lat, longitude: lng }
        : null;
      setData(prev => {
        const next = { ...prev, city, state: stateComp, country, placeAt };
        validate('city', next); validate('country', next);
        return next;
      });
      setTouched(t => ({ ...t, city:true, country:true }));
    });
  }, [validate]);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!key) return;
    if (window.google?.maps?.places) { initAC(); return; }
    if (document.querySelector('#t3d-gm')) return;
    window.initT3DAutocomplete = initAC;
    const s = document.createElement('script');
    s.id = 't3d-gm';
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places&callback=initT3DAutocomplete`;
    s.async = true;
    document.head.appendChild(s);
    return () => { delete window.initT3DAutocomplete; };
  }, [initAC]);

  useEffect(() => { if (currentStep === 2) setTimeout(initAC, 100); }, [currentStep, initAC]);

  /** Brings the first field with a problem to the middle of the screen, once its message has been drawn. */
  function showField(field: FKey) {
    requestAnimationFrame(() => {
      const el = document.getElementById(field);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: 'center' });
    });
  }

  // A new step starts at its top. On a phone the button that opened it sits far below where the step begins.
  const panel = useRef<HTMLDivElement>(null);
  const lastStep = useRef(currentStep);
  useEffect(() => {
    if (lastStep.current === currentStep) return;
    lastStep.current = currentStep;
    const top = panel.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 64) panel.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [currentStep]);

  function advance() {
    const errs = Object.fromEntries(
      (STEP_FIELDS[currentStep] ?? []).map(f => [f, validateField(f, data)]).filter(([,v]) => v)
    ) as Errors;
    if (Object.keys(errs).length) {
      setErrors(e => ({ ...e, ...errs }));
      const t: Touched = {};
      for (const f of STEP_FIELDS[currentStep] ?? []) t[f] = true;
      setTouched(p => ({ ...p, ...t }));
      showField((STEP_FIELDS[currentStep] ?? []).find(f => errs[f])!);
      return;
    }
    // A city typed by hand has to be pinned to a real place before going on. One picked from
    // Google's list already carries its coordinates, and a failed lookup must not trap anyone.
    if (currentStep === 2) {
      // A list on screen, or a place that has to be changed: the way on is through the field,
      // not through this button.
      if (placeOptions || placeBlocked) return;
      if (!data.placeAt && !placeNote) {
        void confirmPlace();
        return;
      }
    }

    setDir('fwd'); setAnimKey(k => k+1); setCurrentStep(currentStep + 1);
  }

  function goBack() { setDir('back'); setAnimKey(k => k+1); setCurrentStep(currentStep - 1); }

  /**
   * Takes the place the person picked from the list.
   *
   * The name is rewritten from the chosen place rather than left as typed, so the report says
   * where they were actually born: "Habor City" becomes "Harbor City, California". Written in one
   * go, because set() drops the coordinates whenever the place fields are edited.
   */
  function choosePlace(option: PlaceOption) {
    const parts = option.label.split(',').map(x => x.trim()).filter(Boolean);
    const country = parts.length > 1 ? parts[parts.length - 1]! : data.country;
    const city    = parts[0] ?? data.city;
    const state   = parts.length > 2 ? parts.slice(1, -1).join(', ') : '';
    setData(prev => ({
      ...prev, city, state, country,
      placeAt: { latitude: option.latitude, longitude: option.longitude },
    }));
    setErrors(e => ({ ...e, city: undefined, country: undefined }));
    setPlaceOptions(null);
    setPlaceNote(null);
    setPlaceBlocked(false);
    setDir('fwd'); setAnimKey(k => k+1); setCurrentStep(currentStep + 1);
  }

  /**
   * Finds out which place a typed city means, before anything is calculated.
   *
   * Only runs when the city was typed by hand: a place picked from Google's list already carries
   * its coordinates, and there is nothing to be uncertain about. This is the path that used to
   * guess in silence — "Harbor City, United States" resolving to Benton Harbor, Michigan, with
   * nobody told.
   *
   * If the lookup itself is unavailable, the person is not blocked. The server no longer invents
   * a place when it cannot find one, so the worst that happens is a clear failure at the end
   * rather than a wrong chart.
   */
  async function confirmPlace(): Promise<void> {
    setPlaceBusy(true);
    setPlaceNote(null);
    try {
      const res = await fetch('/api/app/place-check', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: [data.city, data.state].filter(Boolean).join(', ').trim(),
          country: data.country.trim(),
          birthDate: buildDate(data.birthMonth, data.birthDay, data.birthYear),
        }),
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data?.candidates) && json.data.candidates.length > 0) {
        setPlaceOptions(json.data.candidates as PlaceOption[]);
      } else {
        setPlaceOptions(null);
        setPlaceBlocked(true);
        setPlaceNote(
          (json.error as string | undefined)
          ?? 'We could not find that place. Check the spelling, add the state or region, or try the nearest larger town.',
        );
      }
    } catch {
      // Ours to fix, not theirs to work around.
      setPlaceOptions(null);
      setPlaceBlocked(false);
      setPlaceNote('We could not check that place just now. You can continue, and we will try again when your chart is calculated.');
    } finally {
      setPlaceBusy(false);
    }
  }

  async function submit() {
    setIsCalculating(true); setError(null);
    const firstTouch = rememberFirstTouch();
    track('chart_shown', { source: firstTouch?.source });
    const birthTime = data.birthHour ? buildTime(data.birthHour, data.birthMinute, data.birthPeriod) : undefined;
    try {
      const res  = await fetch('/api/calculate-t3d', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: data.firstName.trim(), middleName: data.middleName.trim() || undefined,
          lastName: data.lastName.trim(),
          // The results come first. An address is added afterwards, if they want their chart pages or a report.
          emailLater: true,
          birthDate: buildDate(data.birthMonth, data.birthDay, data.birthYear),
          birthTime,
          // Where they came from, read from storage rather than from this page: by now they
          // have clicked through three steps and the address bar says nothing useful.
          ...(firstTouch ? { source: firstTouch.source, sourceDetail: firstTouch.detail } : {}),
          birthPlace: {
            city: [data.city, data.state].filter(Boolean).join(', '),
            country: data.country.trim(),
            // Present whenever the place came from Google's list. The server then has nothing to
            // search for: it reads the time zone off the coordinates, which only ever have one.
            ...(data.placeAt ?? {}),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.summary) throw new Error(json.error ?? 'Calculation failed.');
      setResults({ leadId:json.leadId, firstName:data.firstName.trim(), summary:json.summary, email:null, emailToken:json.emailToken ?? null, optInCode:'not-requested', astrology:json.data.astrology, numerology:json.data.numerology, humanDesign:json.data.humanDesign });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setIsCalculating(false);
    }
  }

  // The results take the whole width in place of this panel (CalculatorStage). What was typed is kept for a second go.
  if (results)       return null;
  if (isCalculating) return <LoadingScreen />;

  const maxDays = daysInMonth(data.birthMonth, data.birthYear);
  const dayOpts = Array.from({ length: maxDays }, (_, i) => ({
    value: String(i+1).padStart(2,'0'), label: String(i+1),
  }));

  const animStyle: React.CSSProperties = {
    animation: `${dir === 'fwd' ? 'slideRight' : 'slideLeft'} 0.3s var(--ease) both`,
  };

  return (
    <>
      <style>{`select option { background: #18181B !important; }
      input[type="checkbox"] { accent-color: var(--amber); width: 16px; height: 16px; cursor: pointer; flex-shrink: 0; margin-top: 3px; }
      @media(max-width:640px) { .calc-2col { grid-template-columns: 1fr !important; } .calc-3col { grid-template-columns: 1fr !important; } }`}</style>

      {/* UPGRADE 5 — Thin 3-segment step indicator */}
      <div ref={panel} style={{ scrollMarginTop: 96 }}><StepBar step={currentStep} /></div>

      <div key={animKey} style={animStyle}>

        {/* ── STEP 1 ──────────────────────────────────────────────────────── */}
        {currentStep === 1 && (
          <div style={{ display:'flex', flexDirection:'column', gap:28 }}>
            <div style={{ marginBottom:8 }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(24px,3vw,36px)', fontWeight:400, color:'var(--parchment)', marginBottom:8 }}>
                What&apos;s your full name?
              </h2>
              <p className="t3d-body" style={{ maxWidth:'42ch' }}>
                Your birth name is used for Pythagorean numerology calculations.
              </p>
            </div>

            <div className="calc-2col" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
              <Field label="FIRST NAME" error={errors.firstName} touched={touched.firstName}>
                <UInput id="firstName" name="firstName" placeholder="Your first name" value={data.firstName}
                  error={errors.firstName} touched={touched.firstName}
                  onChange={v => set('firstName',v)} onBlur={() => touch('firstName')} />
              </Field>
              <Field label="LAST NAME" error={errors.lastName} touched={touched.lastName}>
                <UInput id="lastName" name="lastName" placeholder="Your last name" value={data.lastName}
                  error={errors.lastName} touched={touched.lastName}
                  onChange={v => set('lastName',v)} onBlur={() => touch('lastName')} />
              </Field>
            </div>

            <Field label="MIDDLE NAME" note="if you have one">
              <UInput id="middleName" name="middleName" placeholder="Your middle name" value={data.middleName}
                onChange={v => set('middleName',v)} onBlur={() => {}} />
            </Field>

            <p className="t3d-body" style={{ color:'var(--parchment-40)', fontSize:13, lineHeight:1.6, maxWidth:'46ch', marginTop:-12 }}>
              Not everyone has a middle name. If you do, enter it as written on your birth
              certificate — numerology reads every letter of the full name, so leaving it out
              changes your Destiny, Soul Urge and Personality numbers.
            </p>

            {/* UPGRADE 5 — CTA: crimson, zero radius, 11px DM Sans ALL CAPS */}
            <button type="button" onClick={advance} className="t3d-cta" style={{ marginTop:8 }}>
              CONTINUE — BIRTH DATA
            </button>
          </div>
        )}

        {/* ── STEP 2 ──────────────────────────────────────────────────────── */}
        {currentStep === 2 && (
          <div style={{ display:'flex', flexDirection:'column', gap:28 }}>
            <div style={{ marginBottom:8 }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(24px,3vw,36px)', fontWeight:400, color:'var(--parchment)', marginBottom:8 }}>
                When and where were you born?
              </h2>
              <p className="t3d-body" style={{ maxWidth:'42ch' }}>
                Used to calculate your natal chart and Human Design bodygraph.
              </p>
            </div>

            {/* Birth Date */}
            <fieldset style={{ border:'none', padding:0, margin:0 }}>
              <legend className="t3d-label" style={{ marginBottom:10 }}>BIRTH DATE</legend>
              <div className="calc-3col" style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1.4fr', gap:16 }}>
                <Field label="" error={errors.birthMonth} touched={touched.birthMonth}>
                  <USelect id="birthMonth" name="birthMonth" placeholder="Month" value={data.birthMonth}
                    error={errors.birthMonth} touched={touched.birthMonth}
                    options={MONTHS.map((m,i) => ({ value:String(i+1).padStart(2,'0'), label:m }))}
                    onChange={v => pick('birthMonth',v)} onBlur={() => touch('birthMonth')} />
                </Field>
                <Field label="" error={errors.birthDay} touched={touched.birthDay}>
                  <USelect id="birthDay" name="birthDay" placeholder="Day" value={data.birthDay}
                    error={errors.birthDay} touched={touched.birthDay} options={dayOpts}
                    onChange={v => pick('birthDay',v)} onBlur={() => touch('birthDay')} />
                </Field>
                <Field label="" error={errors.birthYear} touched={touched.birthYear}>
                  <USelect id="birthYear" name="birthYear" placeholder="Year" value={data.birthYear}
                    error={errors.birthYear} touched={touched.birthYear}
                    options={YEARS.map(y => ({ value:y, label:y }))}
                    onChange={v => pick('birthYear',v)} onBlur={() => touch('birthYear')} />
                </Field>
              </div>
            </fieldset>

            {/* Birth Time */}
            <fieldset style={{ border:'none', padding:0, margin:0 }}>
              <legend className="t3d-label" style={{ marginBottom:10 }}>
                BIRTH TIME <span style={{ color:'var(--parchment-40)', textTransform:'none', fontSize:10, letterSpacing:'0.05em' }}>optional</span>
              </legend>
              <div style={{ display:'flex', gap:16, alignItems:'flex-start' }}>
                <div style={{ flex:'0 0 100px' }}>
                  <USelect id="birthHour" name="birthHour" placeholder="Hour" value={data.birthHour}
                    options={HOURS.map(h => ({ value:h, label:h }))}
                    onChange={v => set('birthHour',v)} onBlur={() => {}} />
                </div>
                <div style={{ flex:'0 0 100px' }}>
                  <USelect id="birthMinute" name="birthMinute" placeholder="Min" value={data.birthMinute}
                    options={MINUTES.map(m => ({ value:m, label:m }))}
                    onChange={v => set('birthMinute',v)} onBlur={() => {}} />
                </div>
                {/* AM/PM Toggle — underline style to match inputs */}
                <div role="group" aria-label="AM or PM" style={{ display:'flex', borderBottom:'1px solid var(--input-line)' }}>
                  {(['AM','PM'] as const).map(p => (
                    <button key={p} type="button" onClick={() => set('birthPeriod',p)}
                      aria-pressed={data.birthPeriod === p}
                      style={{
                        width:52, height:48, border:'none', cursor:'pointer',
                        fontFamily:"'DM Sans',sans-serif", fontSize:11, fontWeight:500, letterSpacing:'0.12em',
                        background: data.birthPeriod === p ? 'var(--crimson)' : 'transparent',
                        color: data.birthPeriod === p ? 'var(--parchment)' : 'var(--parchment-40)',
                        transition: 'background 0.18s var(--ease), color 0.18s var(--ease)',
                      }}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </fieldset>

            {/* Location */}
            <Field label="BIRTH CITY" error={errors.city} touched={touched.city}>
              <UInput id="city" name="city" placeholder="City of birth" value={data.city}
                error={errors.city} touched={touched.city}
                inputRef={cityRef} onChange={v => set('city',v)} onBlur={() => touch('city')} />
            </Field>
            <div className="calc-2col" style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:24 }}>
              <Field label="STATE / PROVINCE">
                <UInput id="state" name="state" placeholder="State or province" value={data.state}
                  onChange={v => set('state',v)} onBlur={() => {}} />
              </Field>
              <Field label="COUNTRY" error={errors.country} touched={touched.country}>
                <UInput id="country" name="country" placeholder="Country of birth" value={data.country}
                  error={errors.country} touched={touched.country}
                  onChange={v => set('country',v)} onBlur={() => touch('country')} />
              </Field>
            </div>

            {/* Which place was meant. Only ever shown for a city typed by hand — one picked from
                Google's list arrives with its coordinates and needs no confirming. */}
            <div aria-live="polite">
              {data.placeAt && !placeOptions ? (
                <p style={{ margin:'4px 0 0', fontSize:13, lineHeight:1.5, color:'var(--parchment-70)' }}>
                  <span aria-hidden="true" style={{ color:'var(--emerald)', marginRight:6 }}>✓</span>
                  Using the exact location of {[data.city, data.state, data.country].filter(Boolean).join(', ')}.
                </p>
              ) : null}

              {placeOptions ? (
                <div style={{
                  marginTop:4, padding:'16px 18px', borderRadius:10,
                  border:'1px solid var(--grid-line)', background:'rgba(255,255,255,0.02)',
                }}>
                  <p id="place-pick-label" style={{ margin:'0 0 4px', fontSize:14, color:'var(--parchment)' }}>
                    {placeOptions.length === 1 ? 'Is this the right place?' : 'Which one were you born in?'}
                  </p>
                  <p style={{ margin:'0 0 14px', fontSize:13, lineHeight:1.5, color:'var(--parchment-70)' }}>
                    The time zone decides your rising sign and your Human Design, so this has to be the right one.
                  </p>
                  <div role="group" aria-labelledby="place-pick-label" style={{ display:'grid', gap:8 }}>
                    {placeOptions.map(option => (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => choosePlace(option)}
                        style={{
                          display:'flex', alignItems:'center', justifyContent:'space-between', gap:12,
                          minHeight:48, padding:'10px 14px', textAlign:'left', cursor:'pointer',
                          borderRadius:8, border:'1px solid var(--grid-line)',
                          background:'transparent', color:'var(--parchment)', font:'inherit', fontSize:14,
                          transition:'border-color 0.18s var(--ease), background 0.18s var(--ease)',
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--amber)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--grid-line)'; }}
                      >
                        <span>{option.label}</span>
                        {option.utcOffset ? (
                          <span style={{ fontSize:13, color:'var(--parchment-40)', whiteSpace:'nowrap' }}>
                            {option.utcOffset}
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaceOptions(null);
                      setPlaceBlocked(true);
                      // Almost always the state or region is what narrows it: "Harbor City" alone
                      // finds three wrong places, and with "California" it finds the right one.
                      setPlaceNote('Add the state, province or region below, then press Continue again.');
                      cityRef.current?.focus();
                    }}
                    style={{
                      marginTop:12, minHeight:44, padding:'8px 2px', background:'none', border:'none',
                      color:'var(--parchment-70)', font:'inherit', fontSize:13,
                      textDecoration:'underline', textUnderlineOffset:3, cursor:'pointer',
                    }}>
                    None of these — let me edit the city
                  </button>
                </div>
              ) : null}

              {placeNote ? (
                <ErrorText live={false}>{placeNote}</ErrorText>
              ) : null}
            </div>

            <div className="calc-2col" style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:12, marginTop:8 }}>
              <button type="button" onClick={goBack} className="t3d-ghost">← BACK</button>
              {/* While a list is on screen the only ways on are picking one or editing the city,
                  so Continue cannot become a way of skipping the question it just asked. */}
              <button type="button" onClick={advance} className="t3d-cta"
                disabled={placeBusy || !!placeOptions || placeBlocked}
                style={placeOptions || placeBlocked ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}>
                {placeBusy ? 'CHECKING THE PLACE…'
                  : placeOptions ? 'CHOOSE A PLACE ABOVE'
                  : placeBlocked ? 'CHANGE THE PLACE ABOVE'
                  : placeNote ? 'CONTINUE ANYWAY'
                  : 'CONTINUE'}
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3 ──────────────────────────────────────────────────────── */}
        {currentStep === 3 && (
          <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
            <div style={{ marginBottom:8 }}>
              <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:'clamp(24px,3vw,36px)', fontWeight:400, color:'var(--parchment)', marginBottom:8 }}>
                Check your details.
              </h2>
              <p className="t3d-body" style={{ maxWidth:'42ch' }}>
                Your chart depends on every one of these. If something is wrong, go back and change it.
              </p>
            </div>

            {/* Summary */}
            <div style={{ padding:'16px 20px', background:'var(--card-bg)', display:'flex', flexDirection:'column', gap:8 }}>
              {[
                { k:'NAME',     v:[data.firstName, data.middleName, data.lastName].filter(Boolean).join(' ') },
                { k:'DATE',     v:`${MONTHS[parseInt(data.birthMonth)-1] ?? ''} ${parseInt(data.birthDay)}, ${data.birthYear}` },
                { k:'TIME',     v:data.birthHour ? `${data.birthHour}:${data.birthMinute} ${data.birthPeriod}` : 'Not provided' },
                { k:'LOCATION', v:`${data.city}${data.state ? ', ' + data.state : ''}, ${data.country}` },
              ].map(row => (
                <div key={row.k} style={{ display:'flex', gap:16, alignItems:'baseline' }}>
                  <span className="t3d-label" style={{ color:'var(--parchment-40)', minWidth:72 }}>{row.k}</span>
                  <span className="t3d-body" style={{ fontSize:14 }}>{row.v}</span>
                </div>
              ))}
            </div>

            <p className="t3d-body" style={{ fontSize:14, margin:0 }}>
              We save your details so we can find your chart again. Read our{' '}
              <a href="/privacy" style={{ color:'inherit', textDecoration:'underline', textUnderlineOffset:3 }}>privacy policy</a>.
            </p>

            {calculationError && <ErrorText>{calculationError}</ErrorText>}

            <div className="calc-2col" style={{ display:'grid', gridTemplateColumns:'1fr 2fr', gap:12, marginTop:8 }}>
              <button type="button" onClick={goBack} className="t3d-ghost">← BACK</button>
              <button type="button" onClick={submit} className="t3d-cta" style={{ animation:'crimsonPulse 3s var(--ease) infinite' }}>
                CALCULATE MY PROFILE
              </button>
            </div>

            <p className="t3d-label" style={{ textAlign:'center', color:'var(--parchment-40)' }}>
              FREE. NO EMAIL NEEDED. YOUR DATA IS NEVER SOLD.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
