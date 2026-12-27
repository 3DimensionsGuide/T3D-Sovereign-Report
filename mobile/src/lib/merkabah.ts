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
