/**
 * T3D design tokens — the 60-30-10 palette from the brand spec.
 *
 *  60% Dominance : obsidian / charcoal  (base, surfaces)
 *  30% Structure : smoked bronze / graphite (panels, atmosphere)
 *  10% Catalyst  : metallic gold (primary actions + success ONLY)
 *
 * Semantic triad (always paired with an icon glyph + text label,
 * never color alone):
 *  Vehicle (Human Design) = amber
 *  Road (Numerology)      = emerald
 *  Stoplight (Astrology)  = crimson
 */

import type { TextStyle } from 'react-native';

export const colors = {
  obsidian: '#0B0B0C',
  charcoal: '#121214',

  /** Smoked bronze: the soft warm glow behind each screen (was royal purple). */
  purple: '#2A2315',
  /** Graphite: same as `surface`, kept so older references keep working (was amethyst). */
  amethyst: '#1B1A1F',

  /** Smoked graphite: the luxury surface for cards, tabs and sheets. Neutral, so gold and the Triad colors carry the color. */
  surface: '#1B1A1F',
  /** One step lighter, for a card sitting on a card. */
  surfaceRaised: '#28262D',
  /**
   * The chosen tab, chip, day or answer: a soft white fill with bold ivory text. The one main button is solid
   * ivory, so a choice never competes with it.
   */
  picked: 'rgba(245,245,243,0.18)',
  /** The fill of a quiet button, or a row you can choose, on a card. */
  quiet: 'rgba(245,245,243,0.08)',
  /** A faint gold wash. */
  goldWash: 'rgba(212,175,55,0.12)',
  /** A clearly visible neutral outline for chips and buttons on a dark surface. */
  line: 'rgba(245,245,243,0.22)',
  /** A gold divider between table rows. */
  goldLine: 'rgba(212,175,55,0.17)',
  /** A fine gold edge for a card that is worth a second look. */
  goldEdge: 'rgba(212,175,55,0.30)',

  /** The one main button on a screen. Ivory, so yellow only ever means Slow or the Vehicle. */
  action: '#F5F5F3',
  /** The brand metal: the dial, the monogram, and small "you are here" marks. Never a button. */
  gold: '#D4AF37',
  sun: '#F2C94C',

  vehicle: '#E5A93C',
  road: '#1F8A4D',
  stoplight: '#C83E3E',

  /** Primary text on obsidian/charcoal — contrast above 15:1. */
  parchment: '#F5F5F3',
  /** Secondary text — still above 7:1 (WCAG AAA) on obsidian. */
  parchmentMuted: 'rgba(245,245,243,0.72)',
  hairline: 'rgba(245,245,243,0.14)',
  /** Errors and warnings: the same light red as Stoplight text, so there is one light red in the app. */
  danger: '#F79A95',
  /** Off position of every switch. */
  switchOff: '#6B6B73',
} as const;

export const fonts = {
  display: 'PlayfairDisplay_600SemiBold',
  displayRegular: 'PlayfairDisplay_400Regular',
  displayItalic: 'PlayfairDisplay_400Regular_Italic',
  /** The guidance voice: soft italic for the lines that explain or invite, never for data or buttons. */
  voice: 'PlayfairDisplay_400Regular_Italic',
  body: 'DMSans_400Regular',
  bodyMedium: 'DMSans_500Medium',
  bodyBold: 'DMSans_700Bold',
} as const;

/**
 * The guidance voice as a ready-made text style, for the line under a page title. Playfair italic, the
 * display face's own italic, so the app uses two typefaces (Playfair and DM Sans) instead of three. Keep these
 * lines to two at most.
 */
export const guidance = {
  fontFamily: 'PlayfairDisplay_400Regular_Italic',
  // Playfair's default figures are old-style ("20" reads as "zo" in italic); lining figures sit on the line.
  fontVariant: ['lining-nums'] as ('lining-nums')[],
  fontSize: 17,
  lineHeight: 25,
  color: colors.parchmentMuted,
} as const;

/**
 * The one small-label style (eyebrows, "What it means", card kickers): DM Sans Medium, sentence case, never
 * all caps or tracked out. Set the color where it is used: muted by default, a lens text color when the
 * label belongs to a lens.
 */
export const labelStyle = {
  fontFamily: 'DMSans_500Medium',
  fontSize: 13,
  lineHeight: 18,
  letterSpacing: 0.3,
} as const;

/** The three heading steps: a page title, a section title, a card title. */
export const HEADING = { page: 32, section: 24, card: 20 } as const;

/**
 * Equal-width digits, so numbers that change (days, counts, scores) do not shift the text around
 * them.
 *
 * Typed as the TextStyle fragment it is, rather than `as const`. A readonly tuple is not
 * assignable to fontVariant, and one bad entry costs a style sheet its inferred type everywhere —
 * which is how a single mistake here became thirteen errors in SignalRibbon.
 */
export const tabular: Pick<TextStyle, 'fontVariant'> = { fontVariant: ['tabular-nums', 'lining-nums'] };

/** 4pt spacing scale. */
export const space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

/**
 * The type scale: every in-app font size is one of these twelve steps (share cards and wallpapers are drawn
 * on fixed canvases and keep their own sizes). Line heights follow the size.
 * `signal` is the one huge word on Today.
 */
export const TYPE = { caption: 12, label: 13, body: 15, bodyLg: 17, title: 20, subhead: 22, heading: 24, headingLg: 28, headline: 32, display: 34, hero: 40, opener: 46, openerLg: 60, openerXl: 72, signal: 116 } as const;
export const TYPE_STEPS: readonly number[] = Object.values(TYPE);

/** The four letter-spacings: normal text, small labels, eyebrows, and the wordmark. */
export const TRACKING = { tight: 0.3, label: 1.6, eyebrow: 2, wide: 3, wordmark: 5.5 } as const;
export const TRACKING_STEPS: readonly number[] = Object.values(TRACKING);

export const radius = { sm: 8, md: 14, lg: 22 } as const;

/** Apple's minimum comfortable touch target is 44pt; we use 52. */
export const TOUCH = 52;

/**
 * The raised look for something that floats over the page: a soft dark shadow, no outline and no glow.
 * Ordinary cards stay flat.
 */
export const heroCard = {
  shadowColor: '#000000',
  shadowOpacity: 0.5,
  shadowRadius: 28,
  shadowOffset: { width: 0, height: 10 },
} as const;

/**
 * One card, table and tab palette per tab, so each room feels like its own place.
 * Every palette is a near-black tinted toward one hue. Cards have no outline, so each surface is light enough to
 * stand off the obsidian page by itself. Selected states are the same soft white on every tab.
 *  Today     : graphite and gold (the original luxury look)
 *  Timeline  : evergreen. Green reads as growth and progress, the road ahead.
 *  Readings  : deep midnight blue, bluer than My Chart so the two neighbours read apart. Deep blue reads as study, depth and trust.
 *  Practice  : copper espresso. Warm earth reads as ritual, energy and doing.
 *  My Chart  : brushed platinum: lighter surface and brighter silver edge than Today's matte graphite, and the only
 *              room whose cards carry all three Triad colors (see TriadEdge).
 */
export interface RoomTheme {
  /** Card and panel background. */
  surface: string;
  /** A card on a card, and unselected chips. */
  raised: string;
  /** Hairline between rows on the open page. Cards themselves have no outline. */
  edge: string;
  /** Outline of a chip or button. */
  line: string;
  /** Divider between table rows. */
  rule: string;
  /** Fill of a selected chip or tab. */
  wash: string;
}

export const themes = {
  today: { surface: '#1B1A1F', raised: '#28262D', edge: 'rgba(212,175,55,0.30)', line: 'rgba(245,245,243,0.22)', rule: 'rgba(212,175,55,0.17)', wash: 'rgba(245,245,243,0.18)' },
  timeline: { surface: '#14201A', raised: '#1B2A23', edge: 'rgba(96,200,150,0.30)', line: 'rgba(205,238,220,0.22)', rule: 'rgba(96,200,150,0.18)', wash: 'rgba(245,245,243,0.18)' },
  readings: { surface: '#121C30', raised: '#1B2840', edge: 'rgba(128,166,232,0.34)', line: 'rgba(205,218,245,0.22)', rule: 'rgba(128,166,232,0.18)', wash: 'rgba(245,245,243,0.18)' },
  practice: { surface: '#211814', raised: '#2E221B', edge: 'rgba(216,134,88,0.32)', line: 'rgba(246,226,212,0.22)', rule: 'rgba(216,134,88,0.20)', wash: 'rgba(245,245,243,0.18)' },
  chart: { surface: '#20252D', raised: '#232832', edge: 'rgba(205,212,226,0.42)', line: 'rgba(236,239,246,0.26)', rule: 'rgba(205,212,226,0.24)', wash: 'rgba(245,245,243,0.18)' },
} as const satisfies Record<string, RoomTheme>;

export type ThemeName = keyof typeof themes;
