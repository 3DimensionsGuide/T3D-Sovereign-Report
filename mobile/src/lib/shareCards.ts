import { leadLamp } from './signalHero';
import type { TriadToday } from './triadTypes';

/** Every share picture is drawn 340 points wide. A post is saved as 1080 x 1350 (4:5), a Story as 1080 x 1920 (9:16). */
export const POST = { width: 340, height: 425 } as const;
export const STORY = { width: 340, height: 604 } as const;

export type ShareKind = 'today' | 'vehicles' | 'sigil' | 'profile' | 'carousel' | 'wallpaper';

/** In the order they are offered. The names are short enough to be read whole under each small picture. */
export const SHARE_KINDS: readonly { value: ShareKind; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'vehicles', label: 'Two vehicles' },
  { value: 'sigil', label: 'Sigil' },
  { value: 'profile', label: 'Triad' },
  { value: 'carousel', label: 'Three slides' },
  { value: 'wallpaper', label: 'Wallpaper' },
];

export function startKind(asked: string | undefined): ShareKind {
  return SHARE_KINDS.find((k) => k.value === asked)?.value ?? 'today';
}

/** Posts and Stories. The slides are always posts, and a wallpaper has its own shape. */
export const hasShapes = (kind: ShareKind): boolean => kind !== 'carousel' && kind !== 'wallpaper';

/** "Saturn opposes your Sun", as the person would say it in their own post. */
export function inFirstPerson(title: string): string {
  return title.replace(/\byour\b/g, 'my').replace(/\bYour\b/g, 'My');
}

/**
 * The one line under the signal: what set it, named by the lens that Today itself quotes. Never a reason from one lens
 * under a signal that another lens decided.
 */
export function signalLine(data: TriadToday): string | null {
  const { signal } = data;
  if (!signal) return null;
  const lead = leadLamp(signal);
  if (lead === signal.stoplight) {
    if (data.stoplight.lead) return inFirstPerson(data.stoplight.lead.title);
    return lead.state === 'go' ? 'A quiet sky' : null;
  }
  if (lead === signal.road) return `Personal Day ${data.road.numberText}: ${data.road.label}`;
  return data.vehicle.heading;
}
