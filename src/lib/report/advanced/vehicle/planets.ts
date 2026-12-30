/** The thirteen activations of each side of a Human Design chart, in the order a Bodygraph lists them. */
export const PLANET_NAME: Record<string, string> = {
  sun: 'Sun', earth: 'Earth', northNode: 'North Node', southNode: 'South Node', moon: 'Moon', mercury: 'Mercury',
  venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune', pluto: 'Pluto',
};
export const PLANET_ORDER: readonly string[] = Object.keys(PLANET_NAME);
