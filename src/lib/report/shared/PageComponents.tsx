/**
 * T3D Report — Shared Page Components
 *
 * NOTE (December 2026): TechnicalLines below now draws the premium page frame (ivory paper or
 * obsidian glow, gold hairline frame). The ruled-line description that follows is historical.
 *
 * Visual Design System — Layer 8: Technical Line System
 *
 * The TechnicalLines component renders a subtle horizontal rule grid
 * across the full page. This creates the "Spaceship Instruction Manual
 * meets Editorial Wabi-Sabi" tactility: precise enough to be trusted,
 * warm enough to be read, calm enough to let the reader's data matter.
 *
 * Technical spec:
 *   — Horizontal lines at 14pt intervals (≈5mm, standard ruled-paper pitch)
 *   — Line weight: 0.35pt (hairline — perceivable but not readable as lines)
 *   — Ink: #0D0D0E (Charcoal) at 4.5% opacity
 *   — Coverage: full page edge-to-edge (bleeds through margins)
 *   — Layer: positioned absolute at z=0, behind all content
 *
 * Usage:
 *   <Page size="LETTER" style={S.page}>
 *     <TechnicalLines />
 *     <View style={S.content}> ... </View>
 *   </Page>
 *
 * Dark page variant (for dividers, cover, closing letter):
 *   <TechnicalLines variant="dark" />
 *   Uses #F5F5F3 at 3% opacity — barely perceptible but adds depth.
 */

import React from 'react';
import path from 'path';
import { View, Image, Text, Svg, Defs, RadialGradient, Stop, Rect, Polygon, Circle, Path, G } from '@react-pdf/renderer';

// ── The page backdrop ─────────────────────────────────────────────────────────
//
// Every report page draws this first. It was a ruled-line grid; it is now the premium page
// frame approved in December 2026:
//
//   light — warm ivory paper with a faint grain, a gold hairline frame and a small gold
//           diamond at each corner.
//   dark  — deep obsidian with a soft glow behind the content, the same frame and diamonds.
//
// The name stays TechnicalLines so the 70-odd pages that use it pick up the new look without
// each one being edited. It is `fixed`, so a page that runs onto a second sheet keeps its frame.
//
// Geometry every page shares: the frame sits FRAME_INSET points in from the paper edge. Footers
// sit inside it; a section's colour appears as a short bar on the frame's top edge (SectionMark).

export const FRAME_INSET = 20;
const PAGE_W = 612;
const PAGE_H = 792;
const GOLD = '#D4AF37';
const GOLD_INK = '#B8963A';   // a darker gold that reads on ivory
const OBSIDIAN = '#0E0D10';
const PAPER = path.join(process.cwd(), 'src/lib/report/assets/paper.jpg');

interface TechnicalLinesProps {
  variant?: 'light' | 'dark';
  /** Colour at the centre of a dark page's glow. Defaults to a deep royal purple. */
  glow?: string;
}

export function TechnicalLines({ variant = 'light', glow = '#24163A' }: TechnicalLinesProps) {
  const dark = variant === 'dark';
  const ink = dark ? GOLD : GOLD_INK;
  const i = FRAME_INSET;
  const corners = [[i, i], [PAGE_W - i, i], [i, PAGE_H - i], [PAGE_W - i, PAGE_H - i]];

  return (
    <View fixed style={{ position: 'absolute', top: 0, left: 0, width: PAGE_W, height: PAGE_H }}>
      {dark ? (
        <Svg viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} width={PAGE_W} height={PAGE_H} style={{ position: 'absolute', top: 0, left: 0 }}>
          <Defs>
            <RadialGradient id="t3dGlow" cx={PAGE_W / 2} cy={PAGE_H * 0.42} r={430} gradientUnits="userSpaceOnUse">
              <Stop offset="0%" stopColor={glow} />
              <Stop offset="100%" stopColor={OBSIDIAN} />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={PAGE_W} height={PAGE_H} fill="url(#t3dGlow)" />
        </Svg>
      ) : (
        <Image src={PAPER} style={{ position: 'absolute', top: 0, left: 0, width: PAGE_W, height: PAGE_H }} />
      )}
      <Svg viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} width={PAGE_W} height={PAGE_H} style={{ position: 'absolute', top: 0, left: 0 }}>
        <Rect x={i} y={i} width={PAGE_W - i * 2} height={PAGE_H - i * 2} stroke={ink} strokeWidth={0.6} strokeOpacity={dark ? 0.5 : 0.75} fill="none" />
        {corners.map(([x, y], k) => (
          <Polygon key={k} points={`${x},${y - 3.2} ${x + 3.2},${y} ${x},${y + 3.2} ${x - 3.2},${y}`} fill={ink} fillOpacity={dark ? 0.8 : 0.9} />
        ))}
      </Svg>
    </View>
  );
}

/**
 * Dark plates and lens marks (report phase 2).
 *
 * A hero chart sits on a dark plate set into the ivory page, like a print mounted in a dark mat: the charts are
 * drawn light-on-dark, and the plate's hairline is the same gold as the page frame.
 */
export const PLATE = '#131215';
export const PLATE_INK = '#F4EFE4';
export const PLATE_FAINT = '#9A9488';

export function ChartPlate({ children, caption, padding = 18 }: { children: React.ReactNode; caption?: string; padding?: number }) {
  return (
    <View style={{ backgroundColor: PLATE, borderRadius: 4, borderWidth: 0.6, borderColor: GOLD_INK, padding, alignItems: 'center' }}>
      {children}
      {caption ? (
        <Text style={{ fontFamily: 'DM Sans', fontSize: 7.5, color: PLATE_FAINT, marginTop: 10, textAlign: 'center' }}>{caption}</Text>
      ) : null}
    </View>
  );
}

export type Lens = 'vehicle' | 'road' | 'stoplight';
/** The lens colors as they read on a dark page (the light tints the app uses for text). */
export const LENS_ON_DARK: Record<Lens, string> = { vehicle: '#E5A93C', road: '#5BD08F', stoplight: '#F79A95' };
/** The glow at the center of each section opener: the lens's own light, deep enough to keep the page dark. */
export const LENS_GLOW: Record<Lens, string> = { vehicle: '#2A1E0B', road: '#0C2317', stoplight: '#2B1013' };

/**
 * The lens's own shape drawn large in fine line, three times nested: a diamond for the Vehicle, a triangle for
 * the Road, a circle for the Stoplight. The signature element of a section opener.
 */
export function LensMark({ lens, size = 200 }: { lens: Lens; size?: number }) {
  const c = LENS_ON_DARK[lens];
  const m = size / 2;
  const rings = [1, 0.74, 0.48];
  return (
    <Svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      {rings.map((k, i) => {
        const r = m * k - 1;
        const op = [0.75, 0.45, 0.28][i];
        if (lens === 'stoplight') return <Circle key={i} cx={m} cy={m} r={r} stroke={c} strokeWidth={0.8} strokeOpacity={op} fill="none" />;
        if (lens === 'vehicle') return <Polygon key={i} points={`${m},${m - r} ${m + r},${m} ${m},${m + r} ${m - r},${m}`} stroke={c} strokeWidth={0.8} strokeOpacity={op} fill="none" />;
        const h = r * 1.5;
        const top = m - h * 0.62;
        const w = h / Math.sqrt(3);
        return <Polygon key={i} points={`${m},${top} ${m + w},${top + h} ${m - w},${top + h}`} stroke={c} strokeWidth={0.8} strokeOpacity={op} fill="none" />;
      })}
      {lens === 'vehicle' ? <Polygon points={`${m},${m - 7} ${m + 7},${m} ${m},${m + 7} ${m - 7},${m}`} fill={c} /> : null}
      {lens === 'road' ? <Polygon points={`${m},${m - 6} ${m + 6},${m + 5} ${m - 6},${m + 5}`} fill={c} /> : null}
      {lens === 'stoplight' ? <Circle cx={m} cy={m} r={5.5} fill={c} /> : null}
    </Svg>
  );
}

/** The Triad seal for the cover: a gold ring holding the triangle, with the three lens marks at its corners. */
export function TriadSeal({ size = 64 }: { size?: number }) {
  const m = size / 2;
  const r = m - 1;
  const top = { x: m, y: m - r * 0.56 };
  const left = { x: m - r * 0.52, y: m + r * 0.34 };
  const right = { x: m + r * 0.52, y: m + r * 0.34 };
  const d = size * 0.07;
  return (
    <Svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
      <Circle cx={m} cy={m} r={r} stroke={GOLD} strokeWidth={0.9} fill="none" />
      <Circle cx={m} cy={m} r={r - 3} stroke={GOLD} strokeWidth={0.3} strokeOpacity={0.6} fill="none" />
      <G>
        <Polygon points={`${top.x},${top.y} ${right.x},${right.y} ${left.x},${left.y}`} stroke={GOLD} strokeWidth={0.6} strokeOpacity={0.8} fill="none" />
        <Polygon points={`${top.x},${top.y - d} ${top.x + d},${top.y} ${top.x},${top.y + d} ${top.x - d},${top.y}`} fill={LENS_ON_DARK.vehicle} />
        <Polygon points={`${left.x},${left.y - d} ${left.x + d},${left.y + d * 0.8} ${left.x - d},${left.y + d * 0.8}`} fill="#2FA866" />
        <Circle cx={right.x} cy={right.y} r={d * 0.85} fill="#D9534F" />
      </G>
    </Svg>
  );
}

/**
 * AccentRule — a single hairline accent below a heading or data label.
 * Thinner than a standard divider (0.4pt vs 0.5pt), used inside data blocks.
 */
interface AccentRuleProps {
  color?:   string;
  opacity?: number;
  width?:   number | string;
}

export function AccentRule({
  color   = '#0D0D0E',
  opacity = 0.12,
  width   = '100%',
}: AccentRuleProps) {
  return (
    <View
      style={{
        height:          0.4,
        backgroundColor: color,
        opacity,
        width,
      }}
    />
  );
}

/**
 * PageDivider — full-width 0.5pt divider between major content blocks.
 */
export function PageDivider({ opacity = 0.10 }: { opacity?: number }) {
  return (
    <View
      style={{
        height:          0.5,
        backgroundColor: '#0D0D0E',
        opacity,
        width:           '100%',
        marginVertical:  16,
      }}
    />
  );
}

// ─── CARD_MIN_PRESENCE_AHEAD ────────────────────────────────────────────────
/**
 * Shared pagination guard for any content block whose rendered height
 * varies with a reader's actual data (a card, a bordered callout, a
 * per-item block in a list) — pass it as `minPresenceAhead` alongside
 * `wrap={false}` on that block's outer View:
 *
 *   <View wrap={false} minPresenceAhead={CARD_MIN_PRESENCE_AHEAD}>...</View>
 *
 * Without this pairing, react-pdf's default wrap behavior can measure a
 * block as "technically fits" by only a couple of points, split it right
 * at the page boundary, and strand the fragment that didn't fit on a
 * follow-on page that otherwise has nothing on it but the fixed footer —
 * a near-blank orphan page. `wrap={false}` makes the block atomic (it
 * moves to the next page as a whole instead of splitting); the small
 * `minPresenceAhead` buffer is insurance against react-pdf's own
 * text-height rounding placing a block's start right at the edge of the
 * remaining space.
 *
 * First established and documented in Page05Transits.tsx (see that
 * file's docblock for the full debugging history — the `padding: 0`
 * shorthand pitfall that silently clobbers `paddingBottom`, and the
 * separate "two forced breaks in one react-pdf pagination pass produces
 * a blank page" issue, which needs a genuinely separate <Page> rather
 * than relying on auto-flow when it applies). Centralized here so every
 * report page template that stacks variable-height content — not just
 * Transits and Bridges, which independently reinvented the same value —
 * uses one shared, documented constant instead of a silent per-file
 * magic number.
 */
export const CARD_MIN_PRESENCE_AHEAD = 30;

/**
 * Small marks drawn as shapes. The report's fonts have no check mark, cross or dot, and a missing letter prints as a
 * stray character ("Ï"), so these are never typed as text.
 */
export function DrawnMark({ kind, color, size = 8 }: { kind: 'check' | 'cross' | 'dot' | 'ring'; color: string; size?: number }) {
  return (
    <Svg viewBox="0 0 10 10" width={size} height={size}>
      {kind === 'check' ? <Path d="M1.5 5.4 L4 8 L8.6 2.2" stroke={color} strokeWidth={1.5} fill="none" /> : null}
      {kind === 'cross' ? <Path d="M2 2 L8 8 M8 2 L2 8" stroke={color} strokeWidth={1.5} fill="none" /> : null}
      {kind === 'dot' ? <Circle cx={5} cy={5} r={3.4} fill={color} /> : null}
      {kind === 'ring' ? <Circle cx={5} cy={5} r={3} stroke={color} strokeWidth={0.9} fill="none" /> : null}
    </Svg>
  );
}
