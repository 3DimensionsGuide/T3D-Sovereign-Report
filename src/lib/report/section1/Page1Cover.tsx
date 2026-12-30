/**
 * The cover of every report (December 30, 2026, report audit group C): the app's glass Triad on black, the reader's
 * first name as the largest thing on the page, and which report this is.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { TechnicalLines } from '../shared/PageComponents';
import { coverNameSize } from '../shared/fit';
import { C, F, PAGE } from '../tokens';
import type { ReportData } from '../tokens';
import { EditionText } from '../shared/edition';

const S = StyleSheet.create({
  page: { backgroundColor: C.base, padding: 0, fontFamily: F.sans },
  words: { position: 'absolute', left: PAGE.marginH, right: PAGE.marginH, bottom: 58 },
  name: { fontFamily: F.display, fontWeight: 400, color: C.parchment, lineHeight: 1.05, letterSpacing: -0.5, marginBottom: 10 },
  report: { fontFamily: F.display, fontSize: 18, fontStyle: 'italic', color: '#D4AF37', lineHeight: 1.2 },
  rule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.parchment, opacity: 0.22, marginTop: 34, marginBottom: 14 },
  foot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  meta: { fontFamily: F.sans, fontSize: 9.5, color: C.parchmentDim, lineHeight: 1.6 },
});

interface Props {
  data: Pick<ReportData, 'firstName' | 'lastName' | 'generatedAt'>;
  /** The report's name when it is sold on its own. */
  title?: string;
}

export default function Page1Cover({ data, title = 'The T3D Base Report' }: Props) {
  const date = new Date(data.generatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines variant="dark" art="cover" />
      <View style={S.words}>
        <Text style={[S.name, { fontSize: coverNameSize(data.firstName) }]}>{data.firstName}</Text>
        <Text style={S.report}><EditionText standalone={title} sovereign="The T3D Sovereign Report" /></Text>
        <View style={S.rule} />
        <View style={S.foot}>
          <Text style={S.meta}>Prepared for {data.firstName} {data.lastName}{'\n'}{date}</Text>
          <Text style={S.meta}>3dimensions.guide</Text>
        </View>
      </View>
    </Page>
  );
}
