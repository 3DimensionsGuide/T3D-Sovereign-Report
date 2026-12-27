/**
 * The Cosmic Vehicle: T3D's second Human Design chart.
 *
 * In the T3D teaching a person drives two vehicles at once. The Earthly Vehicle is standard Human Design, read from the
 * tropical zodiac. The Cosmic Vehicle is the same birth read from the sidereal zodiac ("theT3Dfiles.pdf", Dimension 3).
 *
 * It uses the two moments already saved with the Human Design chart (birth, and the Sun 88° earlier), the same gate
 * wheel, and the same rules for Centers, Type, Authority and Profile. Only the zodiac changes: Lahiri, the setting the
 * Stoplight uses and one of the two the teaching names. Nothing is stored, so ENGINE_VERSION does not cover it.
 */

import { getPlanetPositionsAtJD } from './astrology';
import { readBodygraph } from './human_design';
import type { HumanDesignResult } from './types';

export type CosmicVehicle = Omit<HumanDesignResult, 'personalityEpoch' | 'designEpoch'>;

/** Null when the saved chart does not carry its two moments. */
export function cosmicVehicle(humanDesign: Partial<Pick<HumanDesignResult, 'personalityEpoch' | 'designEpoch'>> | null | undefined): CosmicVehicle | null {
  const birth = humanDesign?.personalityEpoch?.julianDay;
  const design = humanDesign?.designEpoch?.julianDay;
  if (typeof birth !== 'number' || typeof design !== 'number') return null;
  // Gates come from the planets alone. The place only moves the houses, which a bodygraph does not use.
  const at = (jd: number) => getPlanetPositionsAtJD(jd, 0, 0, true);
  return readBodygraph(at(birth), at(design));
}
