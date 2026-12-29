import type { BodygraphData } from '../charts/chartTypes';

/**
 * What to say about one center when it is tapped on the bodygraph. Pure functions over the server's chart
 * data, with no imports besides types, so they can be tested without the app.
 */
export const CENTER_LABELS: Record<string, string> = {
  head: 'Head', ajna: 'Ajna', throat: 'Throat', g_center: 'G Center', heart: 'Heart',
  solar_plexus: 'Solar Plexus', sacral: 'Sacral', spleen: 'Spleen', root: 'Root',
};

export const centerLabel = (id: string): string => CENTER_LABELS[id] ?? id;

export interface CenterFocusInfo {
  id: string;
  name: string;
  defined: boolean;
  /** Complete channels that touch this center, with the center on their other end. */
  channels: Array<{ gates: [number, number]; name: string; other: string }>;
  /** Gates active in this center whose partner gate is open (so no channel is complete). */
  hanging: number[];
  /** Every active gate that sits in this center. */
  gates: number[];
}

export function centerFocusInfo(hd: BodygraphData, id: string): CenterFocusInfo {
  const channels = hd.channels
    .filter((c) => c.fromCenter === id || c.toCenter === id)
    .map((c) => ({ gates: c.gates, name: c.name, other: c.fromCenter === id ? c.toCenter : c.fromCenter }));
  const inChannel = new Set(hd.channels.flatMap((c) => c.gates));
  const gates = [...new Set(hd.gates.filter((g) => g.center === id).map((g) => g.gate))].sort((a, b) => a - b);
  return {
    id,
    name: centerLabel(id),
    defined: hd.definedCenters.includes(id),
    channels,
    hanging: gates.filter((g) => !inChannel.has(g)),
    gates,
  };
}

const list = (words: string[]): string =>
  words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;

/** A center's full name, "Head Center", "G Center". */
export const centerFullName = (name: string): string => (/center/i.test(name) ? name : `${name} Center`);

/** A center's heading under the chips: "Head Center, open". */
export const focusHeading = (f: CenterFocusInfo): string => `${centerFullName(f.name)}, ${f.defined ? 'defined' : 'open'}`;

/** One or two plain sentences about the center. The heading above already says whether it is defined or open. */
export function focusSentence(f: CenterFocusInfo): string {
  const parts: string[] = [];
  if (f.defined) {
    const to = [...new Set(f.channels.map((c) => centerLabel(c.other)))];
    parts.push(
      f.channels.length > 0
        ? `It is joined to ${list(to.map((n) => `the ${n}`))} by ${f.channels.length === 1 ? 'one channel' : `${f.channels.length} channels`}, so it works the same way in you every day.`
        : 'It works the same way in you every day.',
    );
  } else {
    parts.push('No complete channel runs through it, so it takes in and amplifies what is around you.');
  }
  if (f.hanging.length > 0) {
    parts.push(
      `Gate${f.hanging.length === 1 ? '' : 's'} ${list(f.hanging.map(String))} ${f.hanging.length === 1 ? 'is' : 'are'} active here without a partner, so ${f.hanging.length === 1 ? 'it is' : 'they are'} drawn as ${f.hanging.length === 1 ? 'a short dashed line' : 'short dashed lines'}.`,
    );
  }
  return parts.join(' ');
}

/** Which center the pinned mini bodygraph should light after an accordion opens or closes. The last one opened wins. */
export function nextFocus(current: string | null, id: string, open: boolean): string | null {
  if (open) return id;
  return current === id ? null : current;
}
