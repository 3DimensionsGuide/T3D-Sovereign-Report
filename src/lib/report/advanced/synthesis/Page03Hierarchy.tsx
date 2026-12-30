/**
 * Advanced Sovereign Report — Section IV — Which One Actually Decides?
 *
 * The single most important page in this section. The Stack (previous
 * page) established that all three systems are legitimate and none
 * replaces the others — this page establishes the one rule that makes
 * them usable together: awareness and authority move in opposite
 * directions.
 *
 * Awareness flows Stoplight → Road → Vehicle (notice today's specific
 * signal, place it inside the current season, then bring it to the
 * Vehicle). Authority only ever flows one way, and stops at the Vehicle:
 * no transit and no numerology cycle is ever allowed to make the actual
 * call. This is purely templated doctrine copy — every reader sees the
 * same structure — with one personalization line naming the reader's own
 * Authority in the non-negotiable-rule callout, since that's the specific
 * mechanism the rule is asking them to trust.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../../shared/PageComponents';
import { C, F, PAGE } from '../../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';

const S = StyleSheet.create({
  page: { paddingTop: 40, paddingLeft: 0, paddingRight: 0, paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans }, // QA fix: explicit edges, no padding shorthand (see Page05Transits.tsx)
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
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

  flowRow: { flexDirection: 'row', gap: 10, marginBottom: 22, alignItems: 'stretch' },
  flowStep: {
    flex: 1, padding: 14, ...BOX,
  },
  flowNum: {
    fontFamily: F.display, fontSize: 18, fontWeight: 400, color: C.amberInk, marginBottom: 6,
  },
  flowTitle: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 700, color: C.base, marginBottom: 5,
  },
  flowText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.5, },
  flowArrow: {
    width: 16, alignItems: 'center', justifyContent: 'center',
  },
  flowArrowText: { fontFamily: F.sans, fontSize: 14, color: C.inkSoft },

  ruleBlock: {
    padding: 18,
    ...BOX,
    marginBottom: 16,
  },
  ruleLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 700, color: C.amberInk, marginBottom: 8,
  },
  ruleText: {
    fontFamily: F.display, fontSize: 14, fontWeight: 400, fontStyle: 'italic', color: C.base,
    lineHeight: 1.45,
  },

  noteText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.55, },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

interface Props {
  data: { hdAuthority: string };
}

export default function Page03Hierarchy({ data }: Props) {
  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.amberLine} />
      <View style={S.content}>
        <View fixed>
          <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Integration" sovereign="Book Two · The Integration" /></Text>
          <Text style={S.heading}>Which One Actually Decides?</Text>
        </View>
        <Text style={S.subheading}>
          All three systems are real. Only one of them is allowed to make a decision. This is the
          rule that keeps the other two from quietly taking over.
        </Text>
        <View style={S.headingRule} />

        <View style={S.flowRow}>
          <View style={S.flowStep}>
            <Text style={S.flowNum}>1</Text>
            <Text style={S.flowTitle}>Notice The Stoplight</Text>
            <Text style={S.flowText}>
              What&rsquo;s actually active right now. This is information about today, nothing
              more — it doesn&rsquo;t vote.
            </Text>
          </View>
          <View style={S.flowArrow}><Text style={S.flowArrowText}>→</Text></View>
          <View style={S.flowStep}>
            <Text style={S.flowNum}>2</Text>
            <Text style={S.flowTitle}>Place It On The Road</Text>
            <Text style={S.flowText}>
              Which chapter this falls inside. Context for what today&rsquo;s signal actually
              means — still not a vote.
            </Text>
          </View>
          <View style={S.flowArrow}><Text style={S.flowArrowText}>→</Text></View>
          <View style={S.flowStep}>
            <Text style={S.flowNum}>3</Text>
            <Text style={S.flowTitle}>Decide Through The Vehicle</Text>
            <Text style={S.flowText}>
              The only step with an actual vote. Everything before this is context for your
              Authority — not a substitute for it.
            </Text>
          </View>
        </View>

        <View style={S.ruleBlock}>
          <Text style={S.ruleLabel}>The Non-Negotiable Rule</Text>
          <Text style={S.ruleText}>
            {`“Awareness can come from anywhere. The decision only ever comes from ${data.hdAuthority} Authority — never from how urgent a transit feels, and never from which chapter of the Road you’re standing in.”`}
          </Text>
        </View>

        <Text style={S.noteText}>
          {`This is the one place people override their own design without noticing they’ve done it. A hard transit or a heavy Challenge year can make a decision feel urgent enough that the mind steps in and answers for the body — quietly skipping straight to step three without ever actually running it through ${data.hdAuthority} Authority. The next page names the specific ways this tends to happen.`}
        </Text>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="T3D Advanced Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
