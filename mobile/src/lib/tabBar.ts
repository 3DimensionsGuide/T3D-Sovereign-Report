/**
 * Where the floating tab bar sits. Pure numbers (no React), shared by the bar and by the pages that must scroll
 * clear of it, so the two can never disagree.
 */
export const TAB_BAR = { height: 66, side: 16 } as const;

/** Distance from the bottom of the phone to the bar. On an iPhone it tucks just above the home indicator. */
export function tabBarBottom(insetBottom: number, ios: boolean): number {
  return ios ? Math.max(12, insetBottom - 12) : insetBottom + 12;
}

/** Empty space at the end of a tab page, so its last button can always be scrolled above the bar. */
export function tabBarRoom(insetBottom: number, ios: boolean): number {
  return tabBarBottom(insetBottom, ios) + TAB_BAR.height + 32;
}
