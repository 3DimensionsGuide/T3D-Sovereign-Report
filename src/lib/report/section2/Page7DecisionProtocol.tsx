/**
 * Page 7 — Your Sovereign Decision Protocol
 *
 * Reader need: "What Do I Do When I Must Choose?"
 *
 * The report's most practically valuable page.
 * Decision flow: Vehicle/Authority → Road pattern check → Stoplight timing check
 * Personalized to the reader's actual HD Authority.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE, AUTHORITY_PROTOCOL, ink } from '../tokens';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';
import { forAuthority } from '@/lib/report/schema/authority';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV,
    backgroundColor: '#F5F5F3',
    padding: 0,
    fontFamily: F.sans,
  },
  topRule: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: '#B8963A' },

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
    lineHeight: 1.5,
    marginBottom: 14,
    maxWidth: 460,
  },
  headingRule: {
    width: PAGE.contentWidth,
    height: 0.5,
    backgroundColor: C.base,
    opacity: 0.1,
    marginBottom: 20,
  },

  // ── Decision flow steps ────────────────────────────────────────────────────
  stepsContainer: {
    flexDirection: 'column',
    gap: 0,
  },

  step: {
    flexDirection: 'row',
    gap: 0,
    marginBottom: 0,
  },

  // Left column — step number + connector
  stepLeft: {
    width: 40,
    flexShrink: 0,
    alignItems: 'center',
    gap: 0,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'solid',
  },
  stepNumber: {
    fontFamily: F.sans,
    fontSize: 11,
    fontWeight: 500,
    color: '#FFFFFF',
  },
  stepConnector: {
    width: 1,
    flex: 1,
    minHeight: 20,
    backgroundColor: C.base,
    opacity: 0.15,
    marginVertical: 4,
  },

  // Right column — step content
  stepRight: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 20,
  },
  stepSystem: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    marginBottom: 3,
  },
  stepTitle: {
    fontFamily: F.display,
    fontSize: 14,
    fontWeight: 400,
    color: C.base,
    lineHeight: 1.15,
    marginBottom: 6,
  },

  // The primary question
  stepPrompt: {
    fontFamily: F.display,
    fontSize: 11,
    fontWeight: 400,
    fontStyle: 'italic',
    color: C.base,
    lineHeight: 1.4,
    marginBottom: 8,
  },

  stepInstruction: {
    fontFamily: F.sans,
    fontSize: 11,
    fontWeight: 300,
    color: C.base,
    lineHeight: 1.5,
    marginBottom: 6,
  },
  stepSignal: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.inkSoft,
  },

  // ── Key principle at bottom ───────────────────────────────────────────────
  principle: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 0.5,
    borderTopColor: C.hair,
    borderTopStyle: 'solid',
  },
  principleText: {
    fontFamily: F.display,
    fontSize: 11,
    fontWeight: 400,
    fontStyle: 'italic',
    color: C.base,
    lineHeight: 1.55,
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
  data: Pick<ReportData, 'hdAuthority' | 'hdStrategy' | 'hdType' | 'lifePath' | 'personalYear' | 'sunSign'>;
}

export default function Page7DecisionProtocol({ data }: Props) {
  // Get the authority-specific protocol
  const protocol = forAuthority(AUTHORITY_PROTOCOL, data.hdAuthority);

  // Stoplight, Road, then the Vehicle decides (Tyler, December 30, 2026). "Vehicle, Road, Stoplight" is only the
  // order in which T3D itself is explained.
  const steps = [
    {
      num:    '1',
      system: 'The Stoplight — Astrology',
      title:  'Read The Current Signal',
      color:  C.crimson,
      prompt:      'What are the current conditions signaling?',
      instruction: `Your ${data.sunSign} Sun shapes how you meet decisions by nature. The current season — your Personal Year ${data.personalYear} — sets the broader timing context. Green means conditions support movement. Yellow means proceed with awareness. Red means conditions ask for a pause. It is information, not a vote.`,
      signal:      'Timing is not an excuse to avoid. It is information about when effort will meet the least resistance.',
    },
    {
      num:    '2',
      system: 'The Road — Numerology',
      title:  'Run The Pattern Check',
      color:  C.emerald,
      prompt:      'Does this choice align with where your numbers are pointing?',
      instruction: `Your Life Path ${data.lifePath} has a direction — a kind of question your life keeps asking. Does this decision move toward that question or away from it? In a Personal Year ${data.personalYear}, what is this year's energy asking for?`,
      signal:      'Alignment feels like a deepening. Misalignment often arrives as a quiet sense of going against the grain.',
    },
    {
      num:    '3',
      system: 'The Vehicle — Human Design',
      title:  'Let Your Authority Decide',
      color:  C.amber,
      prompt:      protocol.prompt,
      instruction: protocol.instruction,
      signal:      protocol.signal,
    },
  ];

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      {/* Dark top rule */}
      <View style={[S.topRule, { opacity: 0.85 }]} />

      <View style={S.content}>
        <Text style={S.sectionTag}>Section II — Your Coordinates</Text>
        <Text style={S.heading}>Your Sovereign Decision Protocol</Text>
        <Text style={S.subheading}>
          When you must choose and you're not sure — move through these three checks in order.
          Timing first. Pattern second. Then your Authority decides.
        </Text>
        <View style={S.headingRule} />

        {/* Three steps */}
        <View style={S.stepsContainer}>
          {steps.map((step, i) => (
            <View key={step.num} style={S.step}>
              {/* Step number + connector */}
              <View style={S.stepLeft}>
                <View style={[S.stepCircle, {
                  backgroundColor: ink(step.color),
                  borderColor: ink(step.color),
                }]}>
                  <Text style={S.stepNumber}>{step.num}</Text>
                </View>
                {i < steps.length - 1 && <View style={S.stepConnector} />}
              </View>

              {/* Step content */}
              <View style={S.stepRight}>
                <Text style={[S.stepSystem, { color: ink(step.color) }]}>{step.system}</Text>
                <Text style={S.stepTitle}>{step.title}</Text>
                <Text style={S.stepPrompt}>
                  {step.prompt}
                </Text>
                <Text style={S.stepInstruction}>{step.instruction}</Text>
                <Text style={S.stepSignal}>{step.signal}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Key principle */}
        <View style={S.principle}>
          <Text style={S.principleText}>
            The protocol does not make the decision for you. It surfaces the information that was always available — and helps you hear it before you override it.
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
