/**
 * Makes a real report for an invented person and saves it in sample-reports/, to read before a change goes live.
 * It uses the AI key in .env.local. It does not touch the database or send any email.
 *
 *   npm run sample-report                 the Base Report
 *   npm run sample-report -- advanced     the Advanced Report
 *   npm run sample-report -- sovereign    the full Sovereign Report
 *
 * The command in package.json adds --conditions=import: without it, tsx cannot load the PDF package's word-break
 * files (a fault in @react-pdf/hyphenate 0.1.0). The website is not affected.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import type { Lead } from '../src/server/db/schema';
import { getGenerator } from '../src/lib/products/registry';
import { calculateAstrology } from '../src/server/engines/astrology';
import { calculateHumanDesign } from '../src/server/engines/human_design';
import { calculateNumerology } from '../src/server/engines/numerology';

const birthDate = '1992-04-16';
const birthTime = '11:33';
const place = { city: 'Portland, Oregon', country: 'United States', latitude: 45.5234, longitude: -122.6762, timezone: 'America/Los_Angeles' };
const name = { firstName: 'Maya', middleName: 'Elena', lastName: 'Rivers' };

async function main(): Promise<void> {
  const kind = process.argv[2] === 'sovereign' || process.argv[2] === 'advanced' ? process.argv[2] : 'base';
  const slug = ({ base: 'base-report', advanced: 'advanced-sovereign-report', sovereign: 'sovereign-report' } as const)[kind];
  const birth = { birthDate, birthTime, latitude: place.latitude, longitude: place.longitude, timezone: place.timezone };
  const lead = {
    id: 0,
    email: null,
    ...name,
    birthData: { date: birthDate, time: birthTime, place },
    results: {
      astrology: calculateAstrology(birth),
      humanDesign: calculateHumanDesign(birth),
      numerology: calculateNumerology({ ...name, birthDate }),
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  } as unknown as Lead;

  // The engines say in the log how each page was written. Collect that, and print a short summary instead.
  const log: string[] = [];
  const print = console.log;
  console.log = (...parts: unknown[]) => { log.push(parts.map(String).join(' ')); };
  console.warn = console.log;
  console.error = console.log;
  print(`Making the ${kind[0].toUpperCase()}${kind.slice(1)} Report for Maya Rivers (an invented person). This can take a minute.`);
  const report = await getGenerator(slug).generate(lead);

  mkdirSync('sample-reports', { recursive: true });
  const file = `sample-reports/T3D-sample-${kind}-report.pdf`;
  writeFileSync(file, report.buffer);
  const total = { base: 2, advanced: 4, sovereign: 6 }[kind];
  const standard = log.filter((l) => l.includes('using the standard wording')).length;
  const problems = log.filter((l) => /^\[AI\]/.test(l));
  print(`\nPages written by AI: ${total - standard} of ${total}`);
  for (const p of problems) print(`Note: ${p.replace('[AI] ', '').slice(0, 400)}`);
  print(`Saved: ${file}`);
}

main().then(() => process.exit(0), (error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
