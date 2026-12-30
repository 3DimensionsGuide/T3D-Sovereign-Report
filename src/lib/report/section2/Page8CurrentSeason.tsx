/**
 * Page 8 — Your Current Season
 *
 * Reader need: "What Deserves Attention Now?"
 *
 * Current Personal Year + restrained astrological timing lens.
 * Themes and reflection only — never deterministic outcomes.
 * Emphasis: what the current period is asking for, not what it guarantees.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE, PERSONAL_YEAR_THEMES } from '../tokens';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV,
    backgroundColor: '#F5F5F3',
    padding: 0,
    fontFamily: F.sans,
  },
  topRuleRow: { position: 'absolute', top: 18.75, left: PAGE.marginH, flexDirection: 'row', width: 96, height: 2.5 },
  topRuleAmber:   { flex: 1, height: 1.5, backgroundColor: C.amber },
  topRuleEmerald: { flex: 1, height: 1.5, backgroundColor: C.emerald },
  topRuleCrimson: { flex: 1, height: 1.5, backgroundColor: C.crimson },

  content: {
    flex: 1,
    paddingHorizontal: PAGE.marginH,
    paddingTop: 40,
  },

  // ── Header ────────────────────────────────────────────────────────────────
  sectionTag: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.inkSoft,
    marginBottom: 7,
  },
  heading: {
    fontFamily: F.display,
    fontSize: 24,
    fontWeight: 400,
    color: C.base,
    lineHeight: 1.15,
    marginBottom: 6,
  },
  subheading: {
    fontFamily: F.sans,
    fontSize: 11,
    fontWeight: 300,
    color: C.inkSoft,
    marginBottom: 14,
  },
  headingRule: {
    width: PAGE.contentWidth,
    height: 0.5,
    backgroundColor: C.base,
    opacity: 0.1,
    marginBottom: 20,
  },

  // ── Personal Year block ────────────────────────────────────────────────────
  pyContainer: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 24,
    alignItems: 'flex-start',
  },

  // Large year number on the left
  pyNumberBlock: {
    width: 72,
    height: 72,
    backgroundColor: C.emeraldInk,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  pyNumber: {
    fontFamily: F.display,
    fontSize: 32,
    fontWeight: 700,
    color: '#FFFFFF',
    lineHeight: 1.1,
  },

  pyContent: {
    flex: 1,
    gap: 5,
  },
  pyLabel: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.inkSoft,
  },
  pyTitle: {
    fontFamily: F.display,
    fontSize: 18,
    fontWeight: 400,
    color: C.base,
    lineHeight: 1.2,
  },
  pyEssence: {
    fontFamily: F.sans,
    fontSize: 11,
    fontWeight: 300,
    color: C.base,
    lineHeight: 1.5,
    marginTop: 4,
  },

  // ── Four themes ────────────────────────────────────────────────────────────
  themesLabel: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.inkSoft,
    marginBottom: 10,
  },
  themesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  themeTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    ...BOX,
  },
  themeText: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 400,
    color: C.emeraldInk,
  },

  // ── Caution note ──────────────────────────────────────────────────────────
  cautionBlock: {
    padding: 14,
    ...BOX,
    marginBottom: 20,
  },
  cautionLabel: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.amberInk,
    marginBottom: 5,
  },
  cautionText: {
    fontFamily: F.sans,
    fontSize: 11,
    fontWeight: 300,
    color: C.base,
    lineHeight: 1.5,
  },

  // ── Astrological context note ─────────────────────────────────────────────
  astroSection: {
    borderTopWidth: 0.5,
    borderTopColor: C.hair,
    borderTopStyle: 'solid',
    paddingTop: 16,
    gap: 8,
  },
  astroLabel: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.crimsonInk,
  },
  astroText: {
    fontFamily: F.sans,
    fontSize: 11,
    fontWeight: 300,
    color: C.base,
    lineHeight: 1.5,
    },
  astroDisclaimer: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 400,
    color: C.inkSoft,
    lineHeight: 1.55,
    fontStyle: 'italic',
  },

  // ── Footer ────────────────────────────────────────────────────────────────
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH,
    paddingBottom: 38,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontFamily: F.sans,
    fontSize: 8,
    fontWeight: 400,
    letterSpacing: 1.2,
    color: C.inkSoft,
    textTransform: 'uppercase',
  },
  pageNumber: {
    fontFamily: F.sans,
    fontSize: 8,
    fontWeight: 400,
    color: C.inkSoft,
  },
});

interface Props {
  data: Pick<ReportData, 'personalYear' | 'sunSign' | 'tropicalSun'>;
}

export default function Page8CurrentSeason({ data }: Props) {
  const currentYear = new Date().getFullYear();
  const pyTheme = PERSONAL_YEAR_THEMES[data.personalYear] ?? PERSONAL_YEAR_THEMES[1]!;

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      {/* Three hairline rules */}
      <View style={S.topRuleRow}>
        <View style={S.topRuleAmber}   />
        <View style={S.topRuleEmerald} />
        <View style={S.topRuleCrimson} />
      </View>

      <View style={S.content}>
        <Text style={S.sectionTag}>Section II — Your Coordinates</Text>
        <Text style={S.heading}>Your Current Season</Text>
        <Text style={S.subheading}>
          What the current period is asking for — not what it promises.
        </Text>
        <View style={S.headingRule} />

        {/* Personal Year block */}
        <View style={S.pyContainer}>
          <View style={S.pyNumberBlock}>
            <Text style={S.pyNumber}>{data.personalYear}</Text>
          </View>
          <View style={S.pyContent}>
            <Text style={S.pyLabel}>Personal Year {data.personalYear} · {currentYear}</Text>
            <Text style={S.pyTitle}>{pyTheme.title}</Text>
            <Text style={S.pyEssence}>{pyTheme.essence}</Text>
          </View>
        </View>

        {/* Theme tags */}
        <Text style={S.themesLabel}>Themes This Year</Text>
        <View style={S.themesRow}>
          {pyTheme.themes.map(theme => (
            <View key={theme} style={S.themeTag}>
              <Text style={S.themeText}>{theme}</Text>
            </View>
          ))}
        </View>

        {/* Caution note */}
        <View style={S.cautionBlock}>
          <Text style={S.cautionLabel}>Worth Noting</Text>
          <Text style={S.cautionText}>{pyTheme.caution}</Text>
        </View>

        {/* Astrological context */}
        <View style={S.astroSection}>
          <Text style={S.astroLabel}>Astrological Context — {data.sunSign} Sun</Text>
          <Text style={S.astroText}>
            Your {data.sunSign} Sun ({data.tropicalSun}) shapes how the season's themes arrive for you specifically. Where the Personal Year sets the broader energetic weather, your natal chart describes the coat you're wearing in it — your natural way of moving through whatever the year is asking for.
          </Text>
          <Text style={S.astroDisclaimer}>
            <EditionText standalone="This page stays at the level of theme. The dated transits touching your chart now are read in the Advanced Report." sovereign="This page stays at the level of theme. The dated transits touching your chart now are in Book Two, under The Stoplight, Deepened." />
          </Text>
        </View>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNumber} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
