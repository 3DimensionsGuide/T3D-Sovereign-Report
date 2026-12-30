/**
 * Advanced Sovereign Report — Stoplight Section — Personal Planets
 *
 * The base report's Big Three (Sun, Moon, Rising) only covers three of the
 * eleven points in the chart. This page picks up the next three: Mercury
 * (how you think and communicate), Venus (what you love and value), and
 * Mars (how you act, pursue, and get angry). All three move fast enough
 * that their sign is genuinely personal — the same way the Sun's is.
 *
 * Each card is keyed primarily by the Tropical sign (the working lens
 * used throughout the base report's default placement pages), with the
 * Sidereal sign surfaced as a compact secondary reference when it lands
 * in a different sign — same "meaning doesn't change by lens, only which
 * sign you land in does" architecture used on the Big Three pages, but
 * kept to one interpretive pass per planet rather than a full duplicate
 * page per lens, to keep this section's density in line with the Road
 * section's card-stack pages.
 *
 * Also surfaces which house each planet falls in (via getPlanetHouse(),
 * the same Whole-Sign math Page04OuterPlanets.tsx uses), for consistency
 * with that page — every placement in this section now shows a house,
 * not just the ones where house is the primary lens.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../../shared/PageComponents';
import { C, F, PAGE } from '../../tokens';
import { MERCURY_CONTENT, VENUS_CONTENT, MARS_CONTENT, PERSONAL_PLANETS_MECHANISM, getPlanetHouse } from './stoplight-content';
import type { ReportData } from '../../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';

const ORDINAL = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];

const S = StyleSheet.create({
  page: { paddingTop: 40, paddingLeft: 0, paddingRight: 0, paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans }, // QA fix: explicit edges, no padding shorthand (see Page05Transits.tsx)
  crimsonLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.crimson },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 0 },

  sectionTag: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7,
  },
  heading: {
    fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 9,
  },
  subheading: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.inkSoft,
    lineHeight: 1.5, marginBottom: 14, maxWidth: 460,
  },
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  mechanismBlock: { marginBottom: 16, gap: 5 },
  mechanismLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.crimsonInk,
  },
  mechanismText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.5, },

  stack: { gap: 8 },
  card: {
    padding: 11, ...BOX,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 5 },
  planetBadge: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 700, color: '#FFFFFF', backgroundColor: C.crimsonInk,
    paddingVertical: 4, paddingHorizontal: 8, width: 62, textAlign: 'center',
  },
  headerText: { flex: 1 },
  signRow: { flexDirection: 'row', alignItems: 'baseline', gap: 7 },
  signLabel: {
    fontFamily: F.display, fontSize: 14, fontWeight: 400, color: C.base, lineHeight: 1.2,
  },
  housePill: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.crimsonInk, ...BOX,
    paddingVertical: 2.5, paddingHorizontal: 6,
  },
  siderealNote: { fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.inkSoft, marginTop: 2 },

  themeText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.42, marginBottom: 5,
  },
  detailRow: { flexDirection: 'row', gap: 6, marginBottom: 3 },
  detailLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.crimsonInk, width: 46,
  },
  detailText: { flex: 1, fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.4, },
  detailDivider: { paddingTop: 5, marginTop: 2, borderTopWidth: 0.5, borderTopColor: 'rgba(13,13,14,0.08)' },

  missingBlock: {
    padding: 20, ...BOX, gap: 8,
  },
  missingTitle: { fontFamily: F.display, fontSize: 18, fontWeight: 400, color: C.base, lineHeight: 1.2 },
  missingText: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.5, },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

interface PlanetRow {
  badge: string;
  tropicalSign: string;
  siderealSign: string;
  tropicalHouse: number | null;
  siderealHouse: number | null;
  content: { theme: string; gift: string; friction: string } | undefined;
}

interface Props {
  data: Pick<
    ReportData,
    'tropicalMercury' | 'tropicalVenus' | 'tropicalMars' | 'tropicalAsc' |
    'siderealMercury' | 'siderealVenus' | 'siderealMars' | 'siderealAsc'
  >;
}

export default function Page02PersonalPlanets({ data }: Props) {
  const rows: PlanetRow[] = [
    {
      badge: 'Mercury', tropicalSign: data.tropicalMercury, siderealSign: data.siderealMercury,
      tropicalHouse: getPlanetHouse(data.tropicalMercury, data.tropicalAsc),
      siderealHouse: getPlanetHouse(data.siderealMercury, data.siderealAsc),
      content: MERCURY_CONTENT[data.tropicalMercury],
    },
    {
      badge: 'Venus', tropicalSign: data.tropicalVenus, siderealSign: data.siderealVenus,
      tropicalHouse: getPlanetHouse(data.tropicalVenus, data.tropicalAsc),
      siderealHouse: getPlanetHouse(data.siderealVenus, data.siderealAsc),
      content: VENUS_CONTENT[data.tropicalVenus],
    },
    {
      badge: 'Mars', tropicalSign: data.tropicalMars, siderealSign: data.siderealMars,
      tropicalHouse: getPlanetHouse(data.tropicalMars, data.tropicalAsc),
      siderealHouse: getPlanetHouse(data.siderealMars, data.siderealAsc),
      content: MARS_CONTENT[data.tropicalMars],
    },
  ];
  const hasData = rows.every(r => r.tropicalSign && r.content);

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.crimsonLine} />
      <View style={S.content}>
        <View fixed>
          <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Stoplight" sovereign="Book Two · The Stoplight" /></Text>
          <Text style={S.heading}>Your Personal Planets</Text>
        </View>
        <Text style={S.subheading}>
          Past the Big Three: how you think, what you love, and how you act — three more
          placements that are just as personally yours.
        </Text>
        <View style={S.headingRule} />

        <View style={S.mechanismBlock}>
          <Text style={S.mechanismLabel}>Why These Are Personal to You</Text>
          <Text style={S.mechanismText}>{PERSONAL_PLANETS_MECHANISM}</Text>
        </View>

        {hasData ? (
          <View style={S.stack}>
            {rows.map((r) => {
              const differs = (r.siderealSign && r.siderealSign !== r.tropicalSign) || r.siderealHouse !== r.tropicalHouse;
              return (
                <View style={S.card} key={r.badge}>
                  <View style={S.cardHeaderRow}>
                    <Text style={S.planetBadge}>{r.badge}</Text>
                    <View style={S.headerText}>
                      <View style={S.signRow}>
                        <Text style={S.signLabel}>{r.tropicalSign}</Text>
                        {r.tropicalHouse !== null && <Text style={S.housePill}>{ORDINAL[r.tropicalHouse]} House</Text>}
                      </View>
                      {differs && (
                        <Text style={S.siderealNote}>
                          Sidereal lens: {r.siderealSign}{r.siderealHouse !== null ? ` · ${ORDINAL[r.siderealHouse]} House` : ''}
                        </Text>
                      )}
                    </View>
                  </View>
                  <Text style={S.themeText}>{r.content!.theme}</Text>
                  <View style={S.detailRow}>
                    <Text style={S.detailLabel}>Gift</Text>
                    <Text style={S.detailText}>{r.content!.gift}</Text>
                  </View>
                  <View style={[S.detailRow, S.detailDivider]}>
                    <Text style={S.detailLabel}>Friction</Text>
                    <Text style={S.detailText}>{r.content!.friction}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={S.missingBlock}>
            <Text style={S.missingTitle}>Placement Data Unavailable</Text>
            <Text style={S.missingText}>
              Your Mercury, Venus, and Mars placements are calculated from your full birth data.
              This layer will populate once that data is on file.
            </Text>
          </View>
        )}
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="T3D Advanced Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
