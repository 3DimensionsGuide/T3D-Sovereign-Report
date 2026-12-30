/**
 * Page 22 — Your Pinnacles
 * Four developmental phases as a horizontal road map.
 * Current pinnacle clearly identified. Prior/next as context, not prediction.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { ChartPlate, PLATE_FAINT, PLATE_INK, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import { PINNACLE_THEMES } from './road-content';
import type { ReportData } from '../tokens';
import { T3DSystemDiagram, ChartCaption, FieldLibraryCallout, CHART_CAPTIONS, NumerologyRoadCaption } from '../shared/ChartComponents';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  emeraldLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.emerald },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40,},
  sectionTag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 22, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 8 },
  subheading: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginBottom: 20, maxWidth: 420 },
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  // ── Horizontal road map ────────────────────────────────────────────────────
  roadMapContainer: { flexDirection: 'row', gap: 0, alignSelf: 'stretch' },
  plateWrap: { marginBottom: 24 },

  // Each phase block
  // On the dark plate, as in the free sample: graphite cells, ivory numbers, the current one lit in emerald.
  phaseBlock: {
    flex: 1,
    borderWidth: 0.6, borderColor: '#3A3833', backgroundColor: '#1B1A1D', borderRadius: 3,
    padding: 12, gap: 5,
  },
  phaseBlockCurrent: {
    flex: 1,
    borderWidth: 1.4, borderColor: '#2FA866', borderStyle: 'solid', borderRadius: 3,
    padding: 12, gap: 5,
    backgroundColor: '#12261B',
  },
  phaseBlockDim: {
    flex: 1,
    borderWidth: 0.6, borderColor: '#2E2D2A', backgroundColor: '#18171A', borderRadius: 3,
    padding: 12, gap: 5, opacity: 0.6,
  },

  // Phase connector (arrow between blocks)
  phaseConnector: {
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 2, flexShrink: 0,
  },
  phaseArrow: { fontFamily: F.sans, fontSize: 8, color: PLATE_FAINT },

  phaseLabel: { fontFamily: F.sans, fontSize: 6, fontWeight: 500, letterSpacing: 1.8, textTransform: 'uppercase' },
  phaseLabelCurrent: { fontFamily: F.sans, fontSize: 6, fontWeight: 500, letterSpacing: 1.8, textTransform: 'uppercase', color: '#5BD08F' },
  phaseNumber: { fontFamily: F.display, fontSize: 26, fontWeight: 700, color: PLATE_INK, lineHeight: 1.15, marginBottom: 3 },
  phaseNumberCurrent: { fontFamily: F.display, fontSize: 26, fontWeight: 700, color: '#5BD08F', lineHeight: 1.15, marginBottom: 3 },
  phaseAges: { fontFamily: F.sans, fontSize: 7, fontWeight: 400, color: PLATE_FAINT, letterSpacing: 0.5 },
  phaseName: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 400, color: PLATE_INK, lineHeight: 1.3 },

  // Current indicator
  currentBadge: {
    backgroundColor: '#2FA866', paddingHorizontal: 6, paddingVertical: 3,
    alignSelf: 'flex-start', marginTop: 2,
  },
  currentBadgeText: { fontFamily: F.sans, fontSize: 5.5, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', color: '#0E0D10' },

  // ── Current pinnacle detail ────────────────────────────────────────────────
  currentDetail: {
    padding: 16,
    borderLeftWidth: 2, borderLeftColor: C.emerald, borderLeftStyle: 'solid',
    backgroundColor: '#EFF5EF', gap: 6, marginBottom: 16,
  },
  currentDetailLabel: { fontFamily: F.sans, fontSize: 8, fontWeight: 500, letterSpacing: 2, textTransform: 'uppercase', color: C.emerald },
  currentDetailTheme: { fontFamily: F.display, fontSize: 15, fontWeight: 400, color: C.base, lineHeight: 1.2 },
  currentDetailTerrain: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.base, lineHeight: 1.5, opacity: 0.85 },

  // ── Context note ──────────────────────────────────────────────────────────
  contextNote: {
    padding: 12, backgroundColor: '#F0EEE9',
    borderWidth: 0.5, borderColor: 'rgba(13,13,14,0.1)',
  },
  contextNoteText: { fontFamily: F.display, fontSize: 10.5, fontWeight: 400, fontStyle: 'italic', color: C.base, lineHeight: 1.5, opacity: 0.7 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint },
});

interface Props {
  data: Pick<ReportData, 'pinnacles' | 'lifePath' | 'currentPinnacleIndex'>;
}

export default function Page22Pinnacles({ data }: Props) {
  const pinnacles = data.pinnacles ?? [];
  const currentIdx = data.currentPinnacleIndex ?? 1;

  const currentPinnacle = pinnacles[currentIdx];
  const currentTheme = currentPinnacle
    ? PINNACLE_THEMES[currentPinnacle.number]
    : null;

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.emeraldLine} />
      <View style={S.content}>
        <Text style={S.sectionTag}>Section IV — The Road</Text>
        <Text style={S.heading}>Your Pinnacles</Text>
        <Text style={S.subheading}>
          Four developmental phases mapped across your lifetime. The current Pinnacle is where the Road is most active right now.
        </Text>
        <View style={S.headingRule} />

        {/* Horizontal road map, on a dark plate like the other hero charts */}
        <View style={S.plateWrap}>
        <ChartPlate padding={14}>
        <View style={S.roadMapContainer}>
          {pinnacles.map((p, i) => {
            const isCurrent = i === currentIdx;
            const isPast = i < currentIdx;
            const blockStyle = isCurrent ? S.phaseBlockCurrent : isPast ? S.phaseBlockDim : S.phaseBlock;
            const numStyle = isCurrent ? S.phaseNumberCurrent : S.phaseNumber;
            const labelStyle = isCurrent ? S.phaseLabelCurrent : S.phaseLabel;
            const labelColor = isCurrent ? '#5BD08F' : PLATE_FAINT;

            const ageRange = p.endAge
              ? `Ages ${p.startAge}–${p.endAge}`
              : `Ages ${p.startAge}+`;

            const theme = PINNACLE_THEMES[p.number];

            return (
              <React.Fragment key={i}>
                {i > 0 && (
                  <View style={S.phaseConnector}>
                    <Text style={S.phaseArrow}>→</Text>
                  </View>
                )}
                <View style={blockStyle}>
                  <Text style={[labelStyle, { color: labelColor }]}>
                    {isPast ? 'Completed' : isCurrent ? 'Current' : 'Upcoming'}
                  </Text>
                  <Text style={numStyle}>{p.number}</Text>
                  <Text style={S.phaseAges}>{ageRange}</Text>
                  <Text style={S.phaseName}>{theme?.theme ?? `Pinnacle ${p.number}`}</Text>
                  {isCurrent && (
                    <View style={S.currentBadge}>
                      <Text style={S.currentBadgeText}>NOW</Text>
                    </View>
                  )}
                </View>
              </React.Fragment>
            );
          })}
        </View>
        </ChartPlate>
        </View>

        {/* Current pinnacle detail */}
        {currentPinnacle && currentTheme && (
          <View style={S.currentDetail}>
            <Text style={S.currentDetailLabel}>
              Your Current Pinnacle — {currentPinnacle.number} · {
                currentPinnacle.endAge
                  ? `Ages ${currentPinnacle.startAge}–${currentPinnacle.endAge}`
                  : `Age ${currentPinnacle.startAge}+`
              }
            </Text>
            <Text style={S.currentDetailTheme}>{currentTheme.theme}</Text>
            <Text style={S.currentDetailTerrain}>{currentTheme.terrain}</Text>
          </View>
        )}

        {/* Visual #2 Caption — Numerology Road Map */}
        <NumerologyRoadCaption />

        {/* Context note */}
        <View style={S.contextNote}>
          <Text style={S.contextNoteText}>
            Prior Pinnacles are context — they explain what the current one is building on. Upcoming Pinnacles are orientation — not prediction. The Road unfolds through how you walk it, not despite how you walk it.
          </Text>
        </View>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
