/** When a finger on the top of a sheet is pulling it down, and when letting go closes it. Pure, no imports. */

/** The finger is clearly going down, not sideways and not just resting. */
export function isPullingDown(dx: number, dy: number): boolean {
  return dy > 6 && dy > Math.abs(dx) * 1.2;
}

/** Closes after a quarter of the sheet or 120 points, whichever is less, or with a quick flick down. A flick back up keeps it. */
export function closesSheet(dy: number, speed: number, height: number): boolean {
  if (speed < -0.2) return false;
  if (dy > 24 && speed > 0.7) return true;
  return dy > Math.min(120, height > 0 ? height / 4 : 120);
}
