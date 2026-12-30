/**
 * The three drawings of the scroll story, in the app's own glass: a Bodygraph that lights Center by Center, a night road
 * with a trail of light and four Pinnacles, and a signal lamp inside a zodiac wheel.
 *
 * Each takes `build`, how far it has come (0 to 1), and draws exactly that. Only opacity and transforms change.
 * All of them share one sheet, 390 by 580 points, the width the pictures were made at.
 */
import Image from 'next/image';
import { channelPath, LIGHT_ORDER, LIT_CENTER } from '@/lib/app/glassChart';

export const SHEET_W = 390;
export const SHEET_H = 580;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
// Rounded, so the server and the browser print identical numbers.
const r2 = (n: number) => Math.round(n * 100) / 100;
const share = (n: number, of: number) => `${r2((n / of) * 100)}%`;

function Picture({ name, x = 0, y = 0, w, h, opacity = 1 }: { name: string; x?: number; y?: number; w: number; h: number; opacity?: number }) {
  return (
    <Image
      src={`/glass/${name}.webp`} alt="" width={w} height={h} unoptimized loading="lazy" className="story-glass__part"
      style={{ left: share(x, SHEET_W), top: share(y, SHEET_H), width: share(w, SHEET_W), height: share(h, SHEET_H), opacity: r2(opacity) }}
    />
  );
}

function Sheet({ label, shape, word, children }: { label: string; shape: 'body' | 'road' | 'lamp'; word?: string; children: React.ReactNode }) {
  return (
    <div role="img" aria-label={label} className="story-glass">
      <div className={`story-glass__sheet story-glass__sheet--${shape}`}>{children}</div>
      {word ? <p className="story-glass__word" aria-hidden="true">{word}</p> : null}
    </div>
  );
}

// ── The Vehicle ─────────────────────────────────────────────────────────────
/** One channel between each pair of neighbouring Centers, enough to show how they join. */
const CHANNELS = [[3, 60], [27, 50], [59, 6], [14, 2], [25, 51], [8, 1], [43, 23], [61, 24]].map(([a, b]) => channelPath(a!, b!));

export function Bodygraph({ build }: { build: number }) {
  return (
    <Sheet shape="body" label="Illustration of the nine energy centers of a Human Design bodygraph in glass, lighting up one by one">
      <Picture name="body" w={390} h={560} />
      <svg className="story-glass__part story-glass__draw" viewBox={`0 0 ${SHEET_W} ${SHEET_H}`} fill="none" strokeLinecap="round" aria-hidden="true">
        {CHANNELS.map((d, i) => {
          const on = clamp01((build - 0.12 - i * 0.1) / 0.1);
          return (
            <g key={d} style={{ opacity: r2(on) }}>
              {[18, 12, 7].map((w) => <path key={w} d={d} stroke="#F0A62E" strokeOpacity="0.12" strokeWidth={w} />)}
              <path d={d} stroke="#FFC76E" strokeWidth="3.6" />
            </g>
          );
        })}
      </svg>
      {LIGHT_ORDER.map((id, i) => {
        const [x, y, w, h] = LIT_CENTER[id]!;
        return <Picture key={id} name={`lit-${id}`} x={x} y={y} w={w} h={h} opacity={clamp01((build - i * 0.1) / 0.12)} />;
      })}
    </Sheet>
  );
}

// ── The Road ────────────────────────────────────────────────────────────────
// The shape of the road in the picture, as the app knows it (mobile/src/lib/roadHero.ts). The picture is cut 80 points
// from the top of the app's, so every height here is that much less. tests/app/triadStory.test.ts keeps the two alike.
const CUT = 80;
const shrink = (day: number) => 30 / (day + 30);
const wave = (day: number) => {
  const w = shrink(day);
  return 195 + (118 * Math.sin(day / 24 - 0.25) + 29) * w * (1 - Math.exp(-Math.max(day + 6, 0) / 11)) + 62 * (1 - w) * Math.sin(day / 38);
};
export const roadSpot = (day: number, across = 0): { x: number; y: number; half: number } => {
  const half = 232 * shrink(day);
  return { x: r2(wave(day) + across * half), y: r2(196 + 524 * shrink(day) - CUT), half: r2(half) };
};
const FAR = 420;
// Even steps up the picture for the first 60 days. Past that the road winds fast in very little height, so by the day.
const DAYS = [
  ...Array.from({ length: 41 }, (_, i) => 30 / (shrink(-3) + ((shrink(60) - shrink(-3)) * i) / 40) - 30),
  ...Array.from({ length: 60 }, (_, i) => 66 + i * 6),
];

/** A strip of light laid on the road, so it narrows and bends with it. */
function strip(across: number, width: number): string {
  const side = (d: number) => DAYS.map((day) => { const p = roadSpot(day, across + d); return `${p.x} ${p.y}`; });
  return `M${[...side(-width / 2), ...side(width / 2).reverse()].join('L')}Z`;
}
const HALO = [0.5, 0.38, 0.28, 0.2].map((w) => strip(0, w));
const STRANDS = [-0.07, 0, 0.07].map((a) => ({ body: strip(a, 0.045), core: strip(a, 0.022) }));

/** The four Pinnacles: how far along the road each stands, nearest first. */
const PINNACLES = [6, 19, 43, 95].map((day) => ({ ...roadSpot(day), day }));

export function RoadDrawing({ build }: { build: number }) {
  const drawn = clamp01(build / 0.92);
  const top = roadSpot(-3).y + (roadSpot(FAR).y - roadSpot(-3).y) * drawn;
  return (
    <Sheet shape="road" label="Illustration of a winding road at night leading to a green horizon, with four Pinnacle markers lighting up along the way">
      <Picture name="road" w={390} h={580} />
      <svg className="story-glass__part story-glass__draw" viewBox={`0 0 ${SHEET_W} ${SHEET_H}`} aria-hidden="true">
        <defs><clipPath id="story-road"><rect x="0" y="0" width={SHEET_W} height="700" style={{ transform: `translateY(${r2(top)}px)` }} /></clipPath></defs>
        <g clipPath="url(#story-road)">
          {HALO.map((d) => <path key={d} d={d} fill="#35C27B" fillOpacity="0.1" />)}
          {STRANDS.map((s) => <g key={s.body}><path d={s.body} fill="#35C27B" /><path d={s.core} fill="#D3FFE4" /></g>)}
        </g>
      </svg>
      {PINNACLES.map((p, i) => {
        const size = Math.max(30, p.half * 0.62);
        const on = clamp01((top - p.y) / -14 + 0.2);
        const spot = { x: p.x - size / 2, y: p.y - size * 0.8, w: size, h: size };
        return (
          <span key={p.day}>
            <Picture name="bead-green-dark" {...spot} />
            <Picture name="bead-green" {...spot} opacity={on} />
            <span className="story-glass__number" style={{ left: share(p.x, SHEET_W), top: share(p.y - size * 0.3, SHEET_H), fontSize: `${r2(size * 0.3 / 3.9)}cqw`, opacity: r2(0.45 + 0.55 * on) }}>{i + 1}</span>
          </span>
        );
      })}
    </Sheet>
  );
}

// ── The Stoplight ───────────────────────────────────────────────────────────
const WHEEL = { x: 195, y: 300, r: 174 };
const NATAL = 48; // degrees clockwise from the top
const onWheel = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: r2(WHEEL.x + r * Math.sin(a)), y: r2(WHEEL.y - r * Math.cos(a)) };
};
/** Pictures of the one light the app shows, in the order a wait turns into a yes. `lift` puts each lens on the wheel's middle. */
const LAMPS: readonly { name: string; label: string; lens: number }[] = [
  { name: 'lamp-pause', label: 'Pause', lens: 219 },
  { name: 'lamp-slow', label: 'Slow', lens: 226 },
  { name: 'lamp-go', label: 'Go', lens: 231 },
];

export function SignalDrawing({ build }: { build: number }) {
  const travel = clamp01((build - 0.08) / 0.76);
  const angle = NATAL - 300 * (1 - (1 - Math.pow(1 - travel, 2)));
  const lit = build < 0.42 ? 0 : build < 0.8 ? 1 : 2;
  const natal = onWheel(NATAL, WHEEL.r);
  return (
    <Sheet shape="lamp" word={LAMPS[lit]!.label} label="Illustration of a zodiac wheel where a moving planet meets a fixed point, while the signal lamp inside it changes from Pause to Slow to Go">
      <div className="story-glass__lamps">
        {LAMPS.map((l, i) => <Picture key={l.name} name={l.name} y={WHEEL.y - l.lens} w={390} h={430} opacity={lit === i ? 1 : 0} />)}
      </div>
      <svg className="story-glass__part story-glass__draw" viewBox={`0 0 ${SHEET_W} ${SHEET_H}`} fill="none" stroke="var(--parchment)" aria-hidden="true">
        <circle cx={WHEEL.x} cy={WHEEL.y} r={WHEEL.r} strokeOpacity="0.4" strokeWidth="1.2" />
        {Array.from({ length: 72 }, (_, i) => {
          const a = onWheel(i * 5, WHEEL.r);
          const b = onWheel(i * 5, WHEEL.r - (i % 6 ? 5 : 13));
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeOpacity={i % 6 ? 0.22 : 0.6} />;
        })}
        <circle cx={natal.x} cy={natal.y} r="9" fill="var(--base)" strokeWidth="1.8" />
        <circle cx={natal.x} cy={natal.y} r="17" strokeWidth="1.2" className="story-glass__meet" style={{ opacity: lit === 2 ? 0.7 : 0 }} />
        <g style={{ transformOrigin: `${WHEEL.x}px ${WHEEL.y}px`, transform: `rotate(${r2(angle)}deg)` }}>
          <circle cx={WHEEL.x} cy={WHEEL.y - WHEEL.r} r="11" fill="var(--parchment)" fillOpacity="0.2" stroke="none" />
          <circle cx={WHEEL.x} cy={WHEEL.y - WHEEL.r} r="5.5" fill="var(--parchment)" stroke="none" />
        </g>
      </svg>
    </Sheet>
  );
}
