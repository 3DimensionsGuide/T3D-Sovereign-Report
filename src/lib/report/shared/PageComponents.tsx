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
import { View, Image, Svg, Defs, RadialGradient, Stop, Rect, Polygon } from '@react-pdf/renderer';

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
