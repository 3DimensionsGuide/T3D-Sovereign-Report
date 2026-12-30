/**
 * Advanced Report — Your Two Vehicles: the T3D Dual Vehicle teaching.
 *
 * The Earthly Vehicle is the chart the rest of the report reads. The Cosmic Vehicle is the same birth read from the sidereal
 * zodiac. The page shows both side by side and says how to drive them together, in the wording Tyler approved for the app
 * (December 26, 2026). The steps come from the same file the app uses, so the two cannot drift apart. Sources and choices:
 * the project doc claude/dual-vehicle-teaching.md.
 */

import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { DualVehicleGuide } from '@/lib/app/dualVehicle';
import { BodygraphDrawing } from '../../shared/BodygraphDrawing';
import { LENS_ON_DARK, PANEL, PLATE, PLATE_FAINT, PLATE_INK, TechnicalLines } from '../../shared/PageComponents';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';
import { C, F, PAGE } from '../../tokens';
import type { ReportData } from '../../tokens';

export type VehicleSide = Pick<ReportData, 'hdDefinedCenters' | 'hdActiveGates' | 'hdType' | 'hdStrategy' | 'hdAuthority' | 'hdProfile'>;

const S = StyleSheet.create({
  page: { paddingTop: 40, paddingLeft: 0, paddingRight: 0, paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans },
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
  content: { flex: 1, paddingHorizontal: PAGE.marginH },
  sectionTag: { fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7 },
  heading: { fontFamily: F.display, fontSize: 24, color: C.base, lineHeight: 1.15, marginBottom: 9 },
  subheading: { fontSize: 11, fontWeight: 300, color: C.inkSoft, lineHeight: 1.5, marginBottom: 14, maxWidth: 480 },

  pair: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  side: { flex: 1, backgroundColor: PLATE, borderRadius: 4, borderWidth: 0.6, borderColor: '#B8963A', paddingVertical: 12, paddingHorizontal: 14 },
  name: { fontFamily: F.display, fontSize: 18, color: PLATE_INK, lineHeight: 1.2 },
  covers: { fontSize: 9.5, color: PLATE_FAINT, marginTop: 2, marginBottom: 8 },
  body: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  facts: { flex: 1, gap: 5 },
  type: { fontSize: 14, fontWeight: 500, color: LENS_ON_DARK.vehicle, lineHeight: 1.25 },
  fact: { fontSize: 11, color: PLATE_INK, lineHeight: 1.35 },

  drive: { ...PANEL, padding: 18, marginBottom: 16, gap: 8 },
  driveTitle: { fontFamily: F.display, fontSize: 14, color: PLATE_INK },
  step: { fontSize: 11, color: PLATE_INK, lineHeight: 1.5 },
  balance: { fontSize: 11, color: C.base, lineHeight: 1.5, marginBottom: 8 },
  note: { fontSize: 9.5, color: C.inkSoft, lineHeight: 1.5 },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontSize: 8, color: C.inkSoft },
});

function Side({ name, covers, v }: { name: string; covers: string; v: VehicleSide }) {
  return (
    <View style={S.side}>
      <Text style={S.name}>{name}</Text>
      <Text style={S.covers}>{covers}</Text>
      <View style={S.body}>
        <BodygraphDrawing data={v} width={116} labels={false} />
        <View style={S.facts}>
          <Text style={S.type}>{v.hdType}</Text>
          <Text style={S.fact}>{v.hdStrategy}</Text>
          <Text style={S.fact}>{/authority/i.test(v.hdAuthority) ? v.hdAuthority : `${v.hdAuthority} Authority`}</Text>
          <Text style={S.fact}>{v.hdProfile} Profile</Text>
        </View>
      </View>
    </View>
  );
}

export default function Page08bTwoVehicles({ earthly, cosmic, guide, timeKnown }: {
  earthly: VehicleSide; cosmic: VehicleSide; guide: DualVehicleGuide; timeKnown: boolean;
}) {
  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />
      <View style={S.amberLine} />
      <View style={S.content}>
        <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Vehicle" sovereign="Book Two · The Vehicle" /></Text>
        <Text style={S.heading}>Your Two Vehicles</Text>
        <Text style={S.subheading}>You drive both at once, down one road. In T3D the two together are your Merkabah, a word that comes from the Hebrew for chariot.</Text>

        <View style={S.pair}>
          <Side name="Earthly" covers="Work and practical life" v={earthly} />
          <Side name="Cosmic" covers="Creative and spiritual callings" v={cosmic} />
        </View>

        <View style={S.drive} wrap={false}>
          <Text style={S.driveTitle}>How to drive both</Text>
          {guide.steps.map((s) => <Text key={s} style={S.step}>{s}</Text>)}
        </View>
        <Text style={S.balance}>{guide.balance}</Text>
        <Text style={S.note}>{guide.about}{timeKnown ? '' : ' Both use 12:00 noon because no birth time was entered, so these could change with your real time.'}</Text>
      </View>
      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="T3D Advanced Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
