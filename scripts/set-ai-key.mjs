/**
 * Saves a new Anthropic key in .env.local, after checking that Anthropic accepts it. Never prints the key.
 *
 *   node scripts/set-ai-key.mjs
 */

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const FILE = '.env.local';
const stop = (why) => {
  console.log(`\n${why}\nNothing was changed.`);
  process.exit(1);
};

const ask = createInterface({ input: process.stdin, output: process.stdout });
await ask.question('Go to the browser and copy the new key. Then come back here and press Return. ');
ask.close();

const key = execFileSync('pbpaste', { encoding: 'utf8' }).trim();
if (!key) stop('The clipboard is empty. Copy the key again.');
if (!key.startsWith('sk-ant-')) stop('What you copied is not a key. A key starts with sk-ant-. Use the copy button beside it.');
if (key.startsWith('sk-ant-admin')) stop('That is an Admin key. Make a normal one, under API keys.');
if (/\.\.\.|…/.test(key)) stop('That is the shortened key from the list, not the full one. The full key is shown only once, so make a new one.');
if (/\s/.test(key)) stop('More than the key was copied. Copy only the key.');

const answer = await fetch('https://api.anthropic.com/v1/models', {
  headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' },
}).catch(() => null);
if (!answer) stop('Could not reach Anthropic to check the key. Check your internet and run this again.');
if (!answer.ok) stop(`Anthropic did not accept the key (code ${answer.status}). It may be cut off. Copy it again, or make a new one.`);

const env = readFileSync(FILE, 'utf8');
const line = /^ANTHROPIC_API_KEY=.*$/m;
writeFileSync(FILE, line.test(env) ? env.replace(line, () => `ANTHROPIC_API_KEY=${key}`) : `${env.trimEnd()}\nANTHROPIC_API_KEY=${key}\n`);
console.log('\nAnthropic accepted the key, and it is saved on this Mac.');
