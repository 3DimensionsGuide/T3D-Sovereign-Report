/**
 * Page 43 — Data, Scope, and Reference Notes
 *
 * Birth data used, calculation date, systems included,
 * Field Library link, reflective-framework disclaimer,
 * privacy and data-removal information.
 */

import { PRIVACY_EMAIL } from '@/lib/contact';

import React from 'react';
import { DataQualityBlock, BirthTimeSensitivityBanner } from '../shared/BirthTimeSensitivity';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';
import { SECTION } from '../shared/sections';

const S = StyleSheet.create({
  // Top and bottom padding on the page itself (not the content), so the sheet this page runs onto
  // also starts below the frame and stops above the footer.
  page: { paddingTop: 40, paddingBottom: 62, paddingHorizontal: 0, backgroundColor: '#F5F5F3', fontFamily: F.sans },
  triBar: { position: 'absolute', top: 18.75, left: PAGE.marginH, flexDirection: 'row', width: 96, height: 2.5 },
  barA: { flex: 1, height: 1.5, backgroundColor: C.amber },
  barE: { flex: 1, height: 1.5, backgroundColor: C.emerald },
  barC: { flex: 1, height: 1.5, backgroundColor: C.crimson },
  content: { flex: 1, paddingHorizontal: PAGE.marginH },
  tag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 20, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 20 },
  rule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  // Two-column layout
  twoCol: { flexDirection: 'row', gap: 24 },
  col: { flex: 1, flexDirection: 'column', gap: 0 },

  section: { marginBottom: 12 },
  sectionLabel: {
    fontFamily: F.sans, fontSize: 8, fontWeight: 500, letterSpacing: 2,
    textTransform: 'uppercase', color: C.parchmentFaint, marginBottom: 6,
    paddingBottom: 4, borderBottomWidth: 0.5, borderBottomColor: 'rgba(13,13,14,0.1)',
  },
  dataRow: { flexDirection: 'row', gap: 8, paddingVertical: 3 },
  dataKey: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, color: C.parchmentFaint, width: 88, flexShrink: 0 },
  dataVal: { flex: 1, fontFamily: F.sans, fontSize: 8.5, fontWeight: 300, color: C.base, lineHeight: 1.5 },

  bodyText: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 300, color: C.base, lineHeight: 1.5, opacity: 0.82 },
  linkText: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 400, color: C.emerald, lineHeight: 1.5 },
  smallText: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, opacity: 0.8 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerT: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint },
});

interface Props { data: ReportData; }

export default function Page43DataNotes({ data }: Props) {
  // Parse birth date as local date to avoid UTC timezone shift (e.g., Sept 30 → Sept 29)
  const birthDateFormatted = (() => {
    if (!data.birthDate) return '—';
    const [y, m, d] = data.birthDate.split('-').map(Number);
    const months = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December'];
    return `${months[(m ?? 1) - 1]} ${d}, ${y}`;
  })();


  const systemsRows = [
    { key: 'Human Design', val: 'Ra Uru Hu\'s original system, read at your birth and 88 degrees of the Sun\'s path earlier (about 88 days).' },
    { key: 'Numerology',   val: 'Pythagorean, from your birth date and full birth name. 11, 22 and 33 are kept whole.' },
    { key: 'Astrology',    val: `Tropical and Sidereal (${data.ayanamsha ?? 'Lahiri'}), from the same birth date, time and place. Planet positions: Swiss Ephemeris.` },
    { key: 'Houses',       val: 'Whole Sign, counted from the Rising sign.' },
  ];

  return (
    <Page size="LETTER" style={S.page} id={SECTION.dataNotes.id} bookmark={SECTION.dataNotes.bookmark}>
      <TechnicalLines />

      <View style={S.triBar}><View style={S.barA} /><View style={S.barE} /><View style={S.barC} /></View>
      <View style={S.content}>
        {/* `fixed`: when the birth-time notice pushes this onto a second sheet, that sheet has its title too. */}
        <View fixed>
          <Text style={S.tag}>Section VII — Integration & Close</Text>
          <Text style={S.heading}>Data, Scope & Reference Notes</Text>
        </View>
        <View style={S.rule} />

        {/* ── Ethical Scope Note ───────────────────────────────────────── */}
        <View style={{
          padding: 13,
          backgroundColor: C.base,
          marginBottom: 14,
          gap: 6,
        }}>
          <Text style={{
            fontFamily: F.sans,
            fontSize: 7,
            fontWeight: 700,
            letterSpacing: 2.5,
            textTransform: 'uppercase',
            color: C.amber,
            opacity: 0.85,
            marginBottom: 4,
          }}>
            Ethical Scope Note
          </Text>
          <Text style={{
            fontFamily: F.sans,
            fontSize: 10.5,
            fontWeight: 300,
            color: C.parchment,
            lineHeight: 1.6,
            maxWidth: 460,
          }}>
            <EditionText standalone="The Base Report" sovereign="The Sovereign Report" /> combines interpretive traditions—Human Design, Numerology, and
            Astrology—as reflective tools for self-inquiry. It is not medical, psychological,
            legal, financial, or scientific advice; it does not diagnose conditions, predict
            guaranteed outcomes, or replace qualified professional support. Keep what is useful,
            test it in your lived experience, and retain your own judgment.
          </Text>
        </View>


        {/* Data Quality Report */}
        {data.dataQuality && (
          <>
            <Text style={[S.sectionLabel, { marginBottom: 8 }]}>Calculation Quality Report</Text>
            <DataQualityBlock
              born={`${data.firstName} ${data.lastName}, ${birthDateFormatted}`}
              birthTimeStatus={data.dataQuality.birthTimeStatus}
              timezoneId={data.dataQuality.timezoneId}
              calculationDate={data.dataQuality.calculationDate}
              warnings={data.dataQuality.warnings}
            />
            {data.dataQuality.birthTimeSensitive && (
              <BirthTimeSensitivityBanner
                certainty={data.dataQuality.birthTimeStatus}
              />
            )}
            <View style={[S.rule, { marginTop: 10, marginBottom: 14 }]} />
          </>
        )}

        {/* Two rows rather than two long columns: a column that breaks across sheets loses its place. */}
        <View style={S.twoCol} wrap={false}>
          <View style={S.col}>
            {/* Systems */}
            <View style={S.section}>
              <Text style={S.sectionLabel}>Systems Included</Text>
              {systemsRows.map(r => (
                <View key={r.key} style={[S.dataRow, { alignItems: 'flex-start' }]}>
                  <Text style={[S.dataKey, { width: 66 }]}>{r.key}</Text>
                  <Text style={[S.dataVal, { fontSize: 8 }]}>{r.val}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={S.col}>
            {/* Scope */}
            <View style={S.section}>
              <Text style={S.sectionLabel}>Scope of This Report</Text>
              <Text style={S.bodyText}>
                This report presents a curated selection of placements — chosen because they are useful in daily life. <EditionText standalone="Your gates, Incarnation Cross, Variables and the slower planets are read in the Advanced Report." sovereign="Your gates, Incarnation Cross, Variables and the slower planets are read in Book Two." /> It does not print every planetary degree, a full aspect table, or all twelve houses.
              </Text>
              <Text style={[S.bodyText, { marginTop: 6 }]}>
                The Tropical and Sidereal readings in this report are complementary reflective lenses. They do not provide clinical, financial, legal, scientific, or deterministic guidance. Where no birth time was given, the Rising sign and houses are left out.
              </Text>
            </View>
          </View>
        </View>
        <View style={S.twoCol} wrap={false}>
          <View style={S.col}>
            {/* Field Library */}
            <View style={S.section}>
              <Text style={S.sectionLabel}>Field Library</Text>
              <Text style={S.bodyText}>
                How each system is calculated, and why, is explained at:
              </Text>
              <Text style={[S.linkText, { marginTop: 4 }]}>3dimensions.guide/library</Text>
            </View>
            {/* Privacy */}
            <View style={S.section}>
              <Text style={S.sectionLabel}>Privacy & Data Removal</Text>
              <Text style={S.smallText}>
                Your birth data is used to work out your chart and readings, and is kept only as described in the T3D Privacy Policy at 3dimensions.guide/privacy.
              </Text>
              <Text style={[S.smallText, { marginTop: 5 }]}>
                {`To request removal of your data from T3D systems, email: ${PRIVACY_EMAIL}`}
              </Text>
            </View>
          </View>
          <View style={S.col}>
            {/* Disclaimer */}
            <View style={S.section}>
              <Text style={S.sectionLabel}>Reflective Framework Disclaimer</Text>
              <Text style={S.bodyText}>
                This report is a reflective tool built from three symbolic systems. It is not a substitute for medical, psychological, legal, or financial advice. No interpretation in this report constitutes a diagnosis, prediction, or professional consultation.
              </Text>
              <Text style={[S.bodyText, { marginTop: 6 }]}>
                You are the authority on your own experience. This report offers lenses — not verdicts.
              </Text>
            </View>
          </View>
        </View>
      </View>
      <View style={S.footer} fixed>
        <Text style={S.footerT}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
