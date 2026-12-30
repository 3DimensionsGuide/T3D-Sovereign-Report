/**
 * Page 35 — How You Make Decisions
 *
 * Three-step decision tree. Simple enough to use under pressure.
 * CRITICAL HIERARCHY: Vehicle decides. Road contextualizes. Stoplight informs timing.
 * Road and Stoplight do NOT overrule Vehicle Authority.
 *
 * Flow: A choice appears
 *   → STOPLIGHT — What conditions, timing, or environment need acknowledging?
 *   → ROAD — Does this move honor my deeper pattern and current phase?
 *   → VEHICLE — What does my Authority say? The only step with a vote.
 *   → ACT / WAIT / DECLINE / GATHER MORE INFORMATION
 */
import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, PANEL, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE, ink } from '../tokens';
import { AUTHORITY_PROTOCOL } from '../tokens';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';
import { forAuthority } from '@/lib/report/schema/authority';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  triBar: { position: 'absolute', top: 18.75, left: PAGE.marginH, flexDirection: 'row', width: 96, height: 2.5 },
  barAmber:   { flex: 1, height: 2, backgroundColor: C.amber },
  barEmerald: { flex: 1, height: 2, backgroundColor: C.emerald },
  barCrimson: { flex: 1, height: 2, backgroundColor: C.crimson },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40,},
  sectionTag: { fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7 },
  heading: { fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 6 },
  subheading: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.inkSoft, lineHeight: 1.5, marginBottom: 14, maxWidth: 460 },
  rule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  // ── Entry node ────────────────────────────────────────────────────────────
  entryNode: {
    padding: '10 16', ...PANEL, marginBottom: 0,
    alignSelf: 'flex-start',
  },
  entryText: { fontFamily: F.sans, fontSize: 11, fontWeight: 500, color: C.parchment },

  // ── Arrow connector ───────────────────────────────────────────────────────
  arrowContainer: { paddingLeft: 24, paddingVertical: 4 },
  arrowHead: { fontFamily: F.sans, fontSize: 11, color: C.inkSoft, marginLeft: 6 },

  // ── Step block ────────────────────────────────────────────────────────────
  stepBlock: {
    flexDirection: 'row', ...BOX,
  },
  stepRight: { flex: 1, padding: 12, gap: 4 },
  stepSystem: { fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, },
  stepTitle: { fontFamily: F.display, fontSize: 14, fontWeight: 400, color: C.base, lineHeight: 1.15 },
  stepQuestion: { fontFamily: F.display, fontSize: 11, fontWeight: 400, fontStyle: 'italic', color: C.base, lineHeight: 1.4, },
  stepAnswer: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.5, },

  // ── Hierarchy note ────────────────────────────────────────────────────────
  hierarchyNote: {
    marginTop: 12, padding: '8 12',
    ...BOX,
  },
  hierarchyText: {
    fontFamily: F.display, fontSize: 11, fontWeight: 400, fontStyle: 'italic',
    color: C.base, lineHeight: 1.5, },

  // ── Outcome row ───────────────────────────────────────────────────────────
  outcomeRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  outcomeBlock: { flex: 1, padding: '9 10', ...BOX, alignItems: 'center' },
  outcomeText: { fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.base, textAlign: 'center' },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

function getAuthorityPrompt(authority: string): string {
  return forAuthority(AUTHORITY_PROTOCOL, authority).prompt;
}

interface Props {
  data: Pick<ReportData, 'hdType' | 'hdAuthority' | 'hdStrategy' | 'lifePath' | 'personalYear' | 'sunSign'>;
}

export default function Page35Decisions({ data }: Props) {
  const authorityPrompt = getAuthorityPrompt(data.hdAuthority);

  const steps = [
    {
      color:    C.crimson,
      system:   'Stoplight — Astrology',
      title:    'What conditions need acknowledging?',
      question: `What is the ${data.sunSign} Sun's relationship to this timing? What seasonal or environmental factors are active?`,
      answer:   'The Stoplight informs timing and conditions. It is information, not a vote.',
      isFirst:  true,
    },
    {
      color:    C.emerald,
      system:   'Road — Numerology',
      title:    'Does this move honor my deeper pattern?',
      question: `Does this choice align with Life Path ${data.lifePath} and what a Personal Year ${data.personalYear} is asking for?`,
      answer:   'The Road gives the signal its context: which chapter you are in, and what it asks. Still not a vote.',
      isFirst:  false,
    },
    {
      color:    C.amber,
      system:   'Vehicle — Human Design',
      title:    'What does my Authority say?',
      question: authorityPrompt,
      answer:   `${data.hdType}: ${data.hdStrategy}. Your Authority (${data.hdAuthority}) is the only step with a vote.`,
      isFirst:  false,
    },
  ];

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.triBar}>
        <View style={S.barAmber} />
        <View style={S.barEmerald} />
        <View style={S.barCrimson} />
      </View>
      <View style={S.content}>
        <Text style={S.sectionTag}>Section VI — The Sovereign Operating System</Text>
        <Text style={S.heading}>How You Make Decisions</Text>
        <Text style={S.subheading}>
          A three-step sequence designed to be simple enough to use under real pressure. Run the steps in order. The Vehicle always has the last word.
        </Text>
        <View style={S.rule} />

        {/* Entry node */}
        <View style={S.entryNode}>
          <Text style={S.entryText}>A choice appears</Text>
        </View>

        {steps.map((step) => (
          <React.Fragment key={step.system}>
            {/* Arrow */}
            <View style={S.arrowContainer}>
              <Text style={S.arrowHead}>↓</Text>
            </View>

            {/* Step block */}
            <View style={S.stepBlock}>
              <View style={S.stepRight}>
                <Text style={[S.stepSystem, { color: ink(step.color) }]}>{step.system}</Text>
                <Text style={S.stepTitle}>{step.title}</Text>
                <Text style={S.stepQuestion}>{step.question}</Text>
                <Text style={S.stepAnswer}>{step.answer}</Text>
              </View>
            </View>
          </React.Fragment>
        ))}

        {/* Hierarchy note */}
        <View style={S.hierarchyNote}>
          <Text style={S.hierarchyText}>
            The Stoplight and the Road come first because they are context. The Vehicle comes last because it decides. Nothing before it can overrule your Authority.
          </Text>
        </View>

        {/* Arrow to outcomes */}
        <View style={S.arrowContainer}>
          <Text style={S.arrowHead}>↓</Text>
        </View>

        {/* Four outcomes */}
        <View style={S.outcomeRow}>
          {['Act', 'Wait', 'Decline', 'Gather more'].map(o => (
            <View key={o} style={S.outcomeBlock}>
              <Text style={S.outcomeText}>{o}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
