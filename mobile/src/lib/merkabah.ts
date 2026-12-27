/**
 * The Merkabah: two equal triangles sharing one center. The one pointing down is the Earthly Vehicle, the one pointing
 * up is the Cosmic. Returned as SVG points in a square of the given size.
 */
export function merkabahPoints(size: number, stroke = 2): { earthly: string; cosmic: string } {
  const c = size / 2;
  const r = c - stroke;
  const triangle = (startDeg: number) =>
    [0, 120, 240]
      .map((step) => ((startDeg + step) * Math.PI) / 180)
      .map((a) => `${(c + r * Math.cos(a)).toFixed(2)},${(c + r * Math.sin(a)).toFixed(2)}`)
      .join(' ');
  return { earthly: triangle(90), cosmic: triangle(-90) };
}

/** "Manifesting", the longest word in a Type name, set in the card's 17 pt display type at normal text size, with a little room. */
const LONGEST_WORD = 96;

/**
 * Whether the two vehicles fit next to each other without a Type name breaking mid-word. When the phone's text size is
 * larger or its screen is narrower, the card stacks them instead.
 */
export function vehiclesFitSideBySide(screenWidth: number, fontScale: number): boolean {
  // Screen margins and card padding (24 each side, twice), the gap between the two, and 12 inside each edge.
  const inner = (screenWidth - 96 - 8) / 2 - 24;
  return LONGEST_WORD * fontScale <= inner;
}
