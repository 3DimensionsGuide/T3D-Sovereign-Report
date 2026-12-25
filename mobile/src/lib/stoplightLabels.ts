/**
 * Display wording for the Stoplight reading. The server keeps the report's labels; the app
 * says them shorter and in sentence case, and never repeats what the card title already says.
 */

/** "6°36' Aries" → "6°36′": the card title already names the sign. */
export function degreesOnly(formatted: string, sign: string): string {
  return formatted.replace(new RegExp(`\\s*${sign}\\s*$`), '').replace(/'/g, '′').trim();
}

/** "Complementary flow — Libra Sun, Aries Moon" → title "Libra Sun, Aries Moon", subtitle "Complementary flow". */
export function corePattern(label: string): { title: string; subtitle: string } {
  const [kind, signs] = label.split(' — ');
  if (!signs) return { title: label, subtitle: 'Sun and Moon together' };
  return { title: signs, subtitle: kind!.charAt(0).toUpperCase() + kind!.slice(1).toLowerCase() };
}

/** "Fire-Air Blend" → "Fire–air blend", "Cardinal Dominant" → "Mostly cardinal", "Cardinal + Fixed" → "Cardinal and fixed". */
export function blendLabel(label: string): string {
  const dominant = /^(\w+) Dominant$/.exec(label);
  if (dominant) return `Mostly ${dominant[1]!.toLowerCase()}`;
  const blend = /^(\w+)-(\w+) Blend$/.exec(label);
  if (blend) return `${blend[1]}–${blend[2]!.toLowerCase()} blend`;
  const three = /^Three Elements, No (\w+)$/.exec(label);
  if (three) return `Three elements, no ${three[1]!.toLowerCase()}`;
  const plus = /^(\w+) \+ (\w+)$/.exec(label);
  if (plus) return `${plus[1]} and ${plus[2]!.toLowerCase()}`;
  return label;
}

/** The block is already labelled "Watch for", so the text does not say it again. */
export function dropWatchFor(text: string): string {
  const rest = text.replace(/^Watch for\s+/i, '');
  return rest === text ? text : rest.charAt(0).toUpperCase() + rest.slice(1);
}

const PLANET_BADGE: Record<string, string> = {
  sun: '☉', moon: '☽', mercury: '☿', venus: '♀', mars: '♂', jupiter: '♃', saturn: '♄',
  'north node': '☊', 'south node': '☋',
};

/** The planet's glyph for a timing badge ("Moon" → "☽"), or its first two letters if it has none. */
export function planetBadge(name: string): string {
  const key = name.replace(/^the\s+/i, '').trim().toLowerCase();
  return PLANET_BADGE[key] ?? name.slice(0, 2);
}
