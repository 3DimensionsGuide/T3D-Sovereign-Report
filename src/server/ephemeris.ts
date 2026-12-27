/**
 * Where the Swiss Ephemeris data files are.
 *
 * Without them the library falls back to a built-in approximation (Moshier). That is good to a fraction of an
 * arc-second for the Sun and planets, but the lunar Nodes came out 12 arc-seconds off on average and up to 64.
 * It sounds like nothing, yet a Tone in Human Design is only 94 arc-seconds wide, so about 1 chart in 15 got one
 * wrong Variable arrow. With the files the Nodes agree with NASA's own data to half an arc-second.
 *
 * The files ship inside the `swisseph` package, so nothing has to be downloaded or configured. next.config.ts
 * copies them into the deployed functions. EPHE_PATH still wins when it points at a folder that has them.
 */

import fs from 'node:fs';
import path from 'node:path';

/** Planets and Moon, 1800 to 2399. Both are needed: with one missing the library quietly mixes in the approximation. */
export const EPHEMERIS_FILES = ['sepl_18.se1', 'semo_18.se1'] as const;

let resolved: string | null | undefined;

function hasFiles(dir: string): boolean {
  return EPHEMERIS_FILES.every((f) => fs.existsSync(path.join(dir, f)));
}

/** The folder holding the data files, or null when there is none and the approximation has to be used. */
export function ephemerisPath(): string | null {
  if (resolved !== undefined) return resolved;
  const candidates = [
    process.env.EPHE_PATH ?? '',
    path.join(/* turbopackIgnore: true */ process.cwd(), 'node_modules', 'swisseph', 'ephe'),
  ];
  resolved = candidates.find((dir) => dir !== '' && hasFiles(dir)) ?? null;
  if (resolved === null) {
    console.error('[ephemeris] Data files not found, using the built-in approximation. Node positions will be slightly off.');
  }
  return resolved;
}
