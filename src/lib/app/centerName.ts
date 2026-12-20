/** Center names for reading text. No imports, so the glossary can use it without loading the ephemeris. */

const CENTER_SHORT: Record<string, string> = {
  head: 'Head', ajna: 'Ajna', throat: 'Throat', g_center: 'G', heart: 'Heart',
  sacral: 'Sacral', solar_plexus: 'Solar Plexus', spleen: 'Spleen', root: 'Root',
};

/** A center's name as a reader says it, "Center" included: `g_center` → "G Center", `ajna` → "Ajna Center". */
export function centerName(id: string): string {
  const short = CENTER_SHORT[id];
  if (short) return `${short} Center`;
  const words = id.replace(/_/g, ' ').replace(/\s*center$/i, '');
  return `${words.charAt(0).toUpperCase() + words.slice(1)} Center`;
}
