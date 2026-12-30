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
import { View, Image, Text, Svg, Rect, Polygon, Circle, Path } from '@react-pdf/renderer';

// ── The page backdrop ─────────────────────────────────────────────────────────
//
// Every report page draws this first. It was a ruled-line grid; it is now the premium page
// frame approved in December 2026:
//
//   light — warm ivory paper with a faint grain, a gold hairline frame and a small gold
//           diamond at each corner.
//   dark  — near-black, the same frame and diamonds. With `art`, one of the app's glass scenes fills the page.
//
// The name stays TechnicalLines so the 70-odd pages that use it pick up the new look without
// each one being edited. It is `fixed`, so a page that runs onto a second sheet keeps its frame.
//
// Geometry every page shares: the frame sits FRAME_INSET points in from the paper edge. Footers
// sit inside it; a section's colour appears as a short bar on the frame's top edge (SectionMark).

export const FRAME_INSET = 20;
const PAGE_W = 612;
const PAGE_H = 792;
export const GOLD = '#D4AF37';
const GOLD_INK = '#B8963A';   // a darker gold that reads on ivory
/** The app's own page color. The glass pictures are lit against exactly this, so their edges never show. */
export const NIGHT = '#0B0B0C';
const PAPER = path.join(process.cwd(), 'src/lib/report/assets/paper.jpg');

/**
 * The app's glass, rendered for a letter page (612 x 792 pt, edge to edge). Each path is written out in full because
 * Vercel only ships the files it can see named in the code.
 */
const ART = {
  cover: path.join(process.cwd(), 'src/lib/report/assets/glass/cover.jpg'),
  triad: path.join(process.cwd(), 'src/lib/report/assets/glass/triad.jpg'),
  trio: path.join(process.cwd(), 'src/lib/report/assets/glass/trio.jpg'),
  vehicle: path.join(process.cwd(), 'src/lib/report/assets/glass/vehicle.jpg'),
  road: path.join(process.cwd(), 'src/lib/report/assets/glass/road.jpg'),
  stoplight: path.join(process.cwd(), 'src/lib/report/assets/glass/stoplight.jpg'),
  // Tyler's own painting behind the Closing Letter.
  closing: path.join(process.cwd(), 'src/lib/report/assets/page44-bg.jpg'),
} as const;
/** The three pieces side by side, for the Navigation Card, which is not a letter page. */
export const TRIO_ART = ART.trio;

interface TechnicalLinesProps {
  variant?: 'light' | 'dark';
  /** A glass scene behind a dark page. */
  art?: keyof typeof ART;
}

export function TechnicalLines({ variant = 'light', art }: TechnicalLinesProps) {
  const dark = variant === 'dark';
  const ink = dark ? GOLD : GOLD_INK;
  const i = FRAME_INSET;
  const corners = [[i, i], [PAGE_W - i, i], [i, PAGE_H - i], [PAGE_W - i, PAGE_H - i]];

  return (
    <View fixed style={{ position: 'absolute', top: 0, left: 0, width: PAGE_W, height: PAGE_H }}>
      {art ? (
        <Image src={ART[art]} style={{ position: 'absolute', top: 0, left: 0, width: PAGE_W, height: PAGE_H }} />
      ) : dark ? (
        <View style={{ position: 'absolute', top: 0, left: 0, width: PAGE_W, height: PAGE_H, backgroundColor: NIGHT }} />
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
export const PLATE_FAINT = '#B9B3A6';

/** The one box on the ivory pages: a lighter sheet with a hairline edge. No colored fills and no side stripes. */
export const BOX = { backgroundColor: '#FBF8F1', borderWidth: 0.6, borderColor: '#D8D0BF', borderStyle: 'solid', borderRadius: 4 } as const;
/** The one dark panel, for the thing to do. The same dark as the chart plates. */
export const PANEL = { backgroundColor: PLATE, borderRadius: 4 } as const;

export function ChartPlate({ children, caption, padding = 18 }: { children: React.ReactNode; caption?: string; padding?: number }) {
  return (
    <View style={{ backgroundColor: PLATE, borderRadius: 4, borderWidth: 0.6, borderColor: GOLD_INK, padding, alignItems: 'center' }}>
      {children}
      {caption ? (
        <Text style={{ fontFamily: 'DM Sans', fontSize: 9.5, color: PLATE_FAINT, marginTop: 10, textAlign: 'center' }}>{caption}</Text>
      ) : null}
    </View>
  );
}

export type Lens = 'vehicle' | 'road' | 'stoplight';
/** The lens colors as they read on a dark page (the light tints the app uses for text). */
export const LENS_ON_DARK: Record<Lens, string> = { vehicle: '#E5A93C', road: '#5BD08F', stoplight: '#F79A95' };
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
