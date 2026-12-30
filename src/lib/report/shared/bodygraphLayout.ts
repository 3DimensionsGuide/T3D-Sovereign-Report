/**
 * The Bodygraph drawing's fixed geometry (400 by 600): the nine Centers, the 64 Gates and the 36 channel slots. The
 * numbers are the app's (mobile/src/charts/bodygraphLayout.ts), so the report and the app draw the same body;
 * tests/app/reportGroupB.test.ts keeps them alike. Layout only: what is lit comes from the engine.
 */
import { CHANNELS } from '../section3/gate-content';
export { GATE_ANCHORS } from '../../app/glassChart';

export type Pt = readonly [number, number];

export const BODY_W = 400;
export const BODY_H = 600;

export const CENTER_SHAPES: readonly { id: string; label: string; polygon: readonly Pt[]; labelAt: Pt }[] = [
  { id: 'head', label: 'Head', polygon: [[200, 28], [160, 85], [240, 85]], labelAt: [200, 68] },
  { id: 'ajna', label: 'Ajna', polygon: [[160, 125], [240, 125], [200, 170]], labelAt: [200, 138] },
  { id: 'throat', label: 'Throat', polygon: [[150, 205], [250, 205], [250, 262], [150, 262]], labelAt: [200, 233] },
  { id: 'g_center', label: 'G', polygon: [[200, 290], [240, 330], [200, 370], [160, 330]], labelAt: [200, 330] },
  { id: 'heart', label: 'Heart', polygon: [[280, 320], [305, 375], [255, 375]], labelAt: [280, 362] },
  { id: 'sacral', label: 'Sacral', polygon: [[150, 405], [250, 405], [250, 475], [150, 475]], labelAt: [200, 440] },
  { id: 'spleen', label: 'Spleen', polygon: [[35, 395], [35, 505], [125, 450]], labelAt: [58, 450] },
  { id: 'solar_plexus', label: 'Solar Plexus', polygon: [[365, 395], [365, 505], [275, 450]], labelAt: [338, 450] },
  { id: 'root', label: 'Root', polygon: [[150, 530], [250, 530], [250, 586], [150, 586]], labelAt: [200, 558] },
];

/** The one channel drawn as a curve, by its two gates, smaller first. */
export const CURVED: Readonly<Record<string, Pt>> = { '20-34': [112, 334] };

export const slotKey = (a: number, b: number): string => (a < b ? `${a}-${b}` : `${b}-${a}`);

export const SLOTS: readonly (readonly [number, number])[] = CHANNELS.map((c) => c.gates);
