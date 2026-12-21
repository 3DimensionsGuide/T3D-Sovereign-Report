/**
 * Which edition a page is printing in.
 *
 * The Base and Advanced reports are sold on their own and also bound together as the Sovereign Report. Their pages
 * are the same components either way; only a few words change when they are bound together: the running footer
 * reads "T3D Sovereign Report", the cover reads "The T3D Sovereign Report", and the Advanced pages' top labels say
 * "Book Two". Standalone reports render with no edition set, so their wording is unchanged.
 */

import React from 'react';

export type Edition = 'sovereign';

export const EditionContext = React.createContext<Edition | null>(null);

export const useEdition = () => React.useContext(EditionContext);

/** The text to print: `standalone` in the Base or Advanced report on its own, `sovereign` in the bound edition. */
export function EditionText({ standalone, sovereign }: { standalone: string; sovereign: string }) {
  return <>{useEdition() === 'sovereign' ? sovereign : standalone}</>;
}

/** The running footer label for every page of the bound Sovereign Report. */
export const SOVEREIGN_FOOTER = 'T3D Sovereign Report';
