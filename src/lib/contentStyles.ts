/**
 * Shared styles for the plain reading pages (about, how we calculate, tropical vs sidereal).
 * Same look as the Terms and Privacy pages, kept in one place so the three new pages stay in step.
 */
export const S = {
  wrap:    { maxWidth: 760, margin: '0 auto', padding: 'clamp(28px,4vw,48px)' },
  h1:      { fontFamily: "'Playfair Display', Georgia, serif", fontSize: 'clamp(32px,5vw,48px)', fontWeight: 400, color: 'var(--parchment)', marginBottom: 8, lineHeight: 1.1 },
  meta:    { fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: 'var(--parchment-40)', marginBottom: 32 },
  lead:    { fontFamily: "'DM Sans', sans-serif", fontSize: 17, lineHeight: 1.7, color: 'var(--parchment)', marginBottom: 24 },
  h2:      { fontFamily: "'Playfair Display', Georgia, serif", fontSize: 24, fontWeight: 400, color: 'var(--parchment)', marginTop: 44, marginBottom: 14 },
  p:       { fontFamily: "'DM Sans', sans-serif", fontSize: 15, lineHeight: 1.7, color: 'var(--parchment-70, rgba(245,245,243,0.75))', marginBottom: 16 },
  li:      { fontFamily: "'DM Sans', sans-serif", fontSize: 15, lineHeight: 1.7, color: 'var(--parchment-70, rgba(245,245,243,0.75))', marginBottom: 8 },
  link:    { color: 'var(--emerald)' },
  divider: { height: 1, background: 'var(--card-border, rgba(245,245,243,0.1))', margin: '44px 0' },
} as const;
