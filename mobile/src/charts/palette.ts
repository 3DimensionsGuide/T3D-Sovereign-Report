/** Chart colors — the T3D brand palette, kept in one place for the scene builders. */
export const chartColors = {
  obsidian: '#0B0B0C',
  charcoal: '#121214',
  purple: '#2A2315',
  amethyst: '#17161A',
  gold: '#D4AF37',
  vehicle: '#E5A93C',
  road: '#1F8A4D',
  stoplight: '#C83E3E',
  parchment: '#F5F5F3',
  muted: '#B9B7B2',
  /** The dark fill behind a dot or badge in a drawing. */
  well: '#1B1B20',
  /** Human Design convention: Personality = conscious (light), Design = unconscious (red). */
  personality: '#F5F5F3',
  design: '#E0605C',
  /** Aspect line colors (always also distinguished by dash style + legend). */
  /** The one green: the Road's text tint, also used for Go. */
  flow: '#5BD08F',
  friction: '#F79A95',
  conjunction: '#D4AF37',
} as const;
