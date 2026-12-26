/**
 * Finds the entry for a person's Authority in one of the report's wording tables.
 *
 * Every page used to do this for itself and fall back to the Sacral entry when nothing matched. The chart
 * engine writes "Mental" while most tables file that wording under "None", so a Mental Projector was given
 * the Sacral pages: a gut response they do not have. One lookup, and no Sacral fallback.
 */
export function forAuthority<T>(table: Readonly<Record<string, T>>, authority: string): T {
  const said = authority.toLowerCase();
  const key = Object.keys(table).find((k) => said.includes(k.toLowerCase()));
  // "Mental", "No Inner Authority" and "Environmental" are one Authority under three names. It is also the
  // safest wording if a name is ever not recognized: take your time, and do not look for one inner signal.
  const entry = key ? table[key] : (table['Mental'] ?? table['None']);
  if (entry === undefined) throw new Error(`No wording for "${authority}" Authority`);
  return entry;
}
