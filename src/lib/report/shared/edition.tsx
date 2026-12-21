/**
 * Which edition a page is printing in.
 *
 * The Base and Advanced reports are sold on their own and also bound together as the Sovereign Report. Their pages
 * are the same components either way; only a few words change when they are bound together: the running footer
 * reads "T3D Sovereign Report", the cover reads "The T3D Sovereign Report", and the Advanced pages' top labels say
 * "Book Two". Standalone reports render with no edition set, so their wording is unchanged.
 */

import { AsyncLocalStorage } from 'node:async_hooks';

export type Edition = 'sovereign';

/*
 * The edition is held in Node's AsyncLocalStorage, not in a React context. Next.js builds server routes against
 * React's server build, which has no context API, so a context here broke the production build (Dec 21, 2026).
 * AsyncLocalStorage follows each render through its awaits, so two reports rendering at the same moment never see
 * each other's edition.
 */
const editionStore = new AsyncLocalStorage<Edition>();

/** The edition of the report being rendered right now, or null for a standalone Base or Advanced report. */
export const useEdition = (): Edition | null => editionStore.getStore() ?? null;

/** Render a report in an edition: every page rendered inside `render` sees that edition. */
export function renderInEdition<T>(edition: Edition, render: () => Promise<T>): Promise<T> {
  return editionStore.run(edition, render);
}

/** The text to print: `standalone` in the Base or Advanced report on its own, `sovereign` in the bound edition. */
export function EditionText({ standalone, sovereign }: { standalone: string; sovereign: string }) {
  return <>{useEdition() === 'sovereign' ? sovereign : standalone}</>;
}

/** The running footer label for every page of the bound Sovereign Report. */
export const SOVEREIGN_FOOTER = 'T3D Sovereign Report';
