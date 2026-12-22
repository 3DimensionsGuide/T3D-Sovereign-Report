/** Whole-sign house names, written the same way the readings and the report write them. */
export const HOUSE_NAMES: Record<number, string> = {
  1: 'Identity & First Impression', 2: 'Resources & Values',
  3: 'Communication & Local Life', 4: 'Home & Roots',
  5: 'Creativity & Expression', 6: 'Work & Daily Practice',
  7: 'Partnership & Relationship', 8: 'Depth & Transformation',
  9: 'Philosophy & Expansion', 10: 'Career & Reputation',
  11: 'Community & Vision', 12: 'Inner Life & Hidden Terrain',
};

/** "Resources & Values (house 2)", or "house 2" if the name is unknown, or null with no house. */
export function houseLabel(house: number | null | undefined): string | null {
  if (!house) return null;
  const name = HOUSE_NAMES[house];
  return name ? `${name} (house ${house})` : `house ${house}`;
}

const ORDINAL = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];

/** "12th house · Inner life and hidden terrain": the one way the Stoplight reading names a house. */
export function houseLine(house: number | null | undefined): string | null {
  if (!house) return null;
  const name = HOUSE_NAMES[house];
  const num = `${ORDINAL[house] ?? house} house`;
  if (!name) return num;
  const plain = name.replace(' & ', ' and ');
  return `${num} · ${plain.charAt(0)}${plain.slice(1).toLowerCase()}`;
}
