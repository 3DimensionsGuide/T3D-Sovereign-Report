/**
 * Your Gates — every active Gate in the reader's chart, Center by Center: its name, what lit it, what it gives, and
 * how it shows up out of balance.
 */
import React from 'react';
import { StyleSheet, Page, Text, View } from '@react-pdf/renderer';
import { TechnicalLines } from '../../shared/PageComponents';
import { litGates } from '../../shared/BodygraphDrawing';
import { SLOTS } from '../../shared/bodygraphLayout';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';
import { ALL_CENTERS, CENTER_DISPLAY_NAME } from '../../section3/hd-content';
import { GATE_KEYNOTES } from '../../section3/gate-content';
import { C, F } from '../../tokens';
import type { ReportData } from '../../tokens';
import { GATE_BIRTH } from './gate-birth-content';
import { PLANET_NAME, PLANET_ORDER } from './planets';
import { S as P } from './Page02cChannels';

const S = StyleSheet.create({
  center: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 12, paddingBottom: 4, borderBottomWidth: 0.75, borderBottomColor: C.amberDim },
  centerName: { fontFamily: F.display, fontSize: 14, color: C.base },
  centerState: { fontFamily: F.sans, fontSize: 9, color: C.parchmentFaint },
  row: { flexDirection: 'row', gap: 12, paddingTop: 7, paddingBottom: 6 },
  num: { width: 34, fontFamily: F.display, fontSize: 19, lineHeight: 1.1, color: C.amberDim },
  name: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 500, color: C.base, lineHeight: 1.4 },
  by: { fontWeight: 300, color: C.parchmentFaint },
  text: { fontFamily: F.sans, fontSize: 10, fontWeight: 300, color: C.base, lineHeight: 1.45 },
});

type Data = Pick<ReportData, 'hdActiveGates' | 'hdDefinedCenters' | 'risingSign'>;

/** "Conscious Sun, line 3" for each planet that lit this Gate, the conscious side first. */
export function litBy(gate: number, gates: ReportData['hdActiveGates']): string {
  const rank = (p: string) => { const i = PLANET_ORDER.indexOf(p); return i < 0 ? 99 : i; };
  return gates
    .filter((g) => g.gate === gate)
    .sort((a, b) => (a.epoch === b.epoch ? rank(a.planet) - rank(b.planet) : a.epoch === 'design' ? 1 : -1))
    .map((g, i) => {
      const side = g.epoch === 'design' ? 'unconscious' : 'conscious';
      return `${i === 0 ? side.charAt(0).toUpperCase() + side.slice(1) : side} ${PLANET_NAME[g.planet] ?? g.planet}, line ${g.line}`;
    })
    .join('; ');
}

export default function Page02dGates({ data }: { data: Data }) {
  const lit = litGates(data.hdActiveGates);
  const partners = (g: number) => SLOTS.flatMap(([a, b]) => (a === g ? [b] : b === g ? [a] : [])).filter((x) => lit.has(x));
  const groups = ALL_CENTERS.map((c) => ({
    center: c,
    gates: [...lit.keys()].filter((g) => GATE_KEYNOTES[g]?.center === c).sort((a, b) => a - b),
  })).filter((x) => x.gates.length > 0);

  const Gate = ({ g }: { g: number }) => {
    const joined = partners(g);
    const words = GATE_BIRTH[g];
    return (
      <View style={S.row} wrap={false}>
        <Text style={S.num}>{g}</Text>
        <View style={{ flex: 1 }}>
          <Text style={S.name}>
            {GATE_KEYNOTES[g]?.ichingName ?? ''}
            <Text style={S.by}>{`   ${litBy(g, data.hdActiveGates)}${joined.length ? `. Joined to your Gate ${joined.join(' and ')}` : ''}`}</Text>
          </Text>
          {words ? <Text style={S.text}>{`${words.gift} Off balance: ${words.watch.charAt(0).toLowerCase()}${words.watch.slice(1)}`}</Text> : null}
        </View>
      </View>
    );
  };

  return (
    <Page size="LETTER" style={P.page}>
      <TechnicalLines />
      <View style={P.amberLine} />
      <View style={P.content}>
        <View fixed>
          <Text style={P.tag}><EditionText standalone="Advanced Sovereign Report · The Vehicle" sovereign="Book Two · The Vehicle" /></Text>
          <Text style={P.heading}>Your Gates</Text>
        </View>
        <Text style={[P.sub, { marginBottom: 2 }]}>
          {`All ${lit.size} Gates active in your chart, Center by Center. The conscious ones you tend to recognize in yourself. The unconscious ones other people often notice first. Your Sun Gates carry the most weight.`}
          {data.risingSign === '—' ? ' No birth time was given, so some of these could change with the real time.' : ''}
        </Text>
        {groups.map(({ center, gates }) => (
          <React.Fragment key={center}>
            {/* The Center's name stays with its first Gate, so no heading is left alone at the foot of a sheet. */}
            <View wrap={false}>
              <View style={S.center}>
                <Text style={S.centerName}>{CENTER_DISPLAY_NAME[center] ?? center}</Text>
                <Text style={S.centerState}>{data.hdDefinedCenters.includes(center) ? 'defined' : 'open'}</Text>
              </View>
              <Gate g={gates[0]!} />
            </View>
            {gates.slice(1).map((g) => <Gate key={g} g={g} />)}
          </React.Fragment>
        ))}
      </View>
      <View style={P.footer} fixed>
        <Text style={P.footerText}><EditionText standalone="T3D Advanced Sovereign Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={P.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
