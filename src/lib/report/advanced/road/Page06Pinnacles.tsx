/**
 * Advanced Sovereign Report — Road Section — Your Four Pinnacles
 *
 * Deepens the base report's brief Pinnacle-cycle treatment into a full
 * page: the timing mechanism (how the four life phases are calculated and
 * bounded), then all four of the reader's Pinnacles stacked in order, each
 * with its core mandate and the specific lived experience of that number
 * in that particular phase slot (PINNACLE_CONTENT in road-content.ts). The
 * phase the reader is currently living is visually highlighted.
 *
 * Master Number Pinnacles (11, 22, 33) show coreMandate only — the source
 * material doesn't break Master Numbers down by phase the way it does for
 * 1–9, since they're read as an amplification of their root number's theme
 * rather than four distinct lived stages.
 *
 * Each card's mandate/phase text is data-dependent, so it gets
 * `wrap={false}` + `minPresenceAhead` per Page05Transits.tsx's documented
 * fix for the same orphan-blank-page failure mode — see
 * CARD_MIN_PRESENCE_AHEAD's docblock in PageComponents.tsx.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, CARD_MIN_PRESENCE_AHEAD, TechnicalLines } from '../../shared/PageComponents';
import { C, F, PAGE } from '../../tokens';
import { PINNACLE_CONTENT } from './road-content';
import type { ReportData } from '../../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';

const S = StyleSheet.create({
  page: { paddingTop: 40, paddingLeft: 0, paddingRight: 0, paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans }, // QA fix: explicit edges, no padding shorthand (see Page05Transits.tsx)
  emeraldLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.emerald },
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
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 13 },

  mechanismBlock: { marginBottom: 10, gap: 4 },
  mechanismLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.emeraldInk,
  },
  mechanismText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.42, },

  stack: { gap: 6 },
  card: {
    padding: 8, ...BOX,
  },
  cardCurrent: { borderColor: C.emerald, borderWidth: 1 },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 3 },
  numberBadge: { fontFamily: F.display, fontSize: 18, fontWeight: 700, color: C.emeraldInk, width: 34 },
  headerText: { flex: 1 },
  phaseLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.base, },
  ageRange: { fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.inkSoft, marginTop: 1 },
  currentBadge: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 700,
    color: '#FFFFFF', backgroundColor: C.emeraldInk, paddingVertical: 3, paddingHorizontal: 7,
  },
  mandateText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.36, marginBottom: 4,
  },
  phaseText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.36, paddingTop: 5, borderTopWidth: 0.5, borderTopColor: 'rgba(13,13,14,0.08)',
  },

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

const PHASE_NAMES = ['Time of Attainment', 'Time of Obligation', 'Time of Foundation', 'Time of Culmination'];

function formatAgeRange(startAge: number, endAge: number | null): string {
  return endAge === null ? `Age ${startAge}+` : `Age ${startAge}–${endAge}`;
}

interface Props {
  data: Pick<ReportData, 'pinnacles' | 'currentPinnacleIndex'>;
}

export default function Page06Pinnacles({ data }: Props) {
  const hasPinnacles = Array.isArray(data.pinnacles) && data.pinnacles.length === 4;

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.emeraldLine} />
      <View style={S.content}>
        <View fixed>
          <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Road" sovereign="Book Two · The Road" /></Text>
          <Text style={S.heading}>Your Four Pinnacles</Text>
        </View>
        <Text style={S.subheading}>
          Your life runs through four distinct phases, each with its own governing number — the
          environment, the opportunity set, the &ldquo;degree program&rdquo; you&rsquo;re enrolled in.
        </Text>
        <View style={S.headingRule} />

        <View style={S.mechanismBlock}>
          <Text style={S.mechanismLabel}>How These Phases Are Timed</Text>
          <Text style={S.mechanismText}>
            Your First Pinnacle runs from birth to age (36 minus your Life Path). Your Second and Third
            Pinnacles each cover the following nine years. Your Fourth Pinnacle then runs from the end
            of the Third for the rest of your life. Master Numbers (11, 22, 33) are never reduced here —
            they run on their root number&rsquo;s timeline, at a higher, more demanding voltage.
          </Text>
        </View>

        {hasPinnacles ? (
          <View style={S.stack}>
            {data.pinnacles.map((p, i) => {
              const content = PINNACLE_CONTENT[p.number];
              const isCurrent = i === data.currentPinnacleIndex;
              const phaseText = content?.phases?.[i];
              return (
                <View
                  style={[S.card, isCurrent ? S.cardCurrent : {}]}
                  key={i}
                  wrap={false}
                  minPresenceAhead={CARD_MIN_PRESENCE_AHEAD}
                >
                  <View style={S.cardHeaderRow}>
                    <Text style={S.numberBadge}>{p.number}</Text>
                    <View style={S.headerText}>
                      <Text style={S.phaseLabel}>{p.label} · {PHASE_NAMES[i]}</Text>
                      <Text style={S.ageRange}>{formatAgeRange(p.startAge, p.endAge)}</Text>
                    </View>
                    {isCurrent && <Text style={S.currentBadge}>Now</Text>}
                  </View>
                  {content && <Text style={S.mandateText}>{content.coreMandate}</Text>}
                  {phaseText && <Text style={S.phaseText}>{phaseText}</Text>}
                </View>
              );
            })}
          </View>
        ) : (
          <View style={S.missingBlock}>
            <Text style={S.missingTitle}>Pinnacle Data Unavailable</Text>
            <Text style={S.missingText}>
              Your Pinnacle cycles are calculated from your full birth date. This layer will populate
              once that data is on file.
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
