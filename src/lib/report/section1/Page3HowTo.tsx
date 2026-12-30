/**
 * Page 3 — How To Use This Guide
 *
 * Reader need: "Where Do I Start?"
 *
 * Three reading modes:
 *   1. "Read in one sitting"       — Pages 1–46
 *   2. "Use before a decision"     — Pages 5–9, then relevant dimension
 *   3. "Return during friction"    — Pages 10–46
 *
 * Three-step path diagram:
 *   ORIENT → LOCATE → APPLY
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV,
    backgroundColor: '#F5F5F3',
    padding: 0,
    fontFamily: F.sans,
  },
  topRule: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.emerald },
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
  },
  headingRule: {
    width: PAGE.contentWidth,
    height: 0.5,
    backgroundColor: C.base,
    opacity: 0.12,
    marginBottom: 20,
  },

  // ── Reading modes ─────────────────────────────────────────────────────────
  modesContainer: {
    gap: 0,
    marginBottom: 14,
  },

  // Each mode card
  modeCard: {
    paddingVertical: 13,
    paddingHorizontal: 0,
    borderBottomWidth: 0.5,
    borderBottomColor: C.hair,
    borderBottomStyle: 'solid',
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },
  modeCardLast: {
    paddingVertical: 13,
    paddingHorizontal: 0,
    flexDirection: 'row',
    gap: 16,
    alignItems: 'flex-start',
  },

  // Mode number badge
  modeBadge: {
    width: 22,
    height: 22,
    borderWidth: 0.5,
    borderColor: C.hair,
    borderStyle: 'solid',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  modeBadgeText: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.base,
  },

  modeBody: {
    flex: 1,
    gap: 4,
  },

  // Mode title + page range on same row
  modeTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  modeTitle: {
    fontFamily: F.display,
    fontSize: 14,
    fontWeight: 400,
    fontStyle: 'italic',
    color: C.base,
  },
  modePages: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.inkSoft,
  },

  modeWhen: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.inkSoft,
    marginTop: 2,
  },
  modeDesc: {
    fontFamily: F.sans,
    fontSize: 11,
    fontWeight: 300,
    color: C.base,
    lineHeight: 1.5,
    marginTop: 4,
  },

  // ── Three-step path diagram ───────────────────────────────────────────────
  pathLabel: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.inkSoft,
    marginBottom: 14,
  },
  pathContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 0,
    ...BOX,
    padding: 0,
  },

  // Each step
  pathStep: {
    flex: 1,
    padding: 14,
    alignItems: 'flex-start',
    gap: 4,
  },
  pathStepMiddle: {
    flex: 1,
    padding: 14,
    alignItems: 'flex-start',
    gap: 4,
    borderLeftWidth: 0.5,
    borderLeftColor: C.hair,
    borderLeftStyle: 'solid',
    borderRightWidth: 0.5,
    borderRightColor: C.hair,
    borderRightStyle: 'solid',
    opacity: 0.15,
  },

  // Step connector arrow between steps
  pathArrow: {
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  pathArrowText: {
    fontFamily: F.sans,
    fontSize: 11,
    color: C.inkSoft,
  },

  stepNumber: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 500,
    color: C.inkSoft,
  },
  stepTitle: {
    fontFamily: F.display,
    fontSize: 14,
    fontWeight: 700,
    color: C.base,
  },
  stepPages: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 400,
    color: C.inkSoft,
    marginTop: 2,
  },
  stepDesc: {
    fontFamily: F.sans,
    fontSize: 9.5,
    fontWeight: 300,
    color: C.base,
    lineHeight: 1.55,
    marginTop: 4,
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

// Reading mode data
const MODES = [
  {
    num:   '01',
    title: 'Read in one sitting',
    when:  'For · First encounter',
    pages: 'The whole guide',
    desc:  'Set aside 90 minutes and read linearly from the beginning. Don\'t stop to research unfamiliar terms — let the complete picture land before you interrogate any part of it. Comprehension compounds as you go.',
  },
  {
    num:   '02',
    title: 'Use before a decision',
    when:  'For · A specific choice',
    pages: 'Section II, then III–V',
    desc:  'Start with Your Coordinates (Section II), then navigate to the dimension most relevant to your question. Human Design when the question is about how to act. Numerology when it\'s about timing. Astrology when it\'s about external conditions.',
  },
  {
    num:   '03',
    title: 'Return during friction',
    when:  'For · When something isn\'t working',
    pages: 'Sections III–VI',
    desc:  'Open to the section that speaks to the friction and read slowly. The insights in this report tend to reorganize themselves when you\'re in the middle of something — they mean more when there\'s something specific at stake.',
  },
];

export default function Page3HowTo() {
  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      {/* Emerald hairline at top */}
      <View style={S.topRule} />

      <View style={S.content}>

        <Text style={S.sectionTag}>Section I — Arrival</Text>
        <Text style={S.heading}>How to Use This Guide</Text>
        <Text style={S.subheading}>
          Three modes, depending on what you need right now.
        </Text>
        <View style={S.headingRule} />

        {/* Three reading modes */}
        <View style={S.modesContainer}>
          {MODES.map((mode, i) => (
            <View key={mode.num} style={i === MODES.length - 1 ? S.modeCardLast : S.modeCard}>
              {/* Number badge */}
              <View style={S.modeBadge}>
                <Text style={S.modeBadgeText}>{mode.num}</Text>
              </View>

              {/* Content */}
              <View style={S.modeBody}>
                <View style={S.modeTitleRow}>
                  <Text style={S.modeTitle}>{mode.title}</Text>
                  <Text style={S.modePages}>{mode.pages}</Text>
                </View>
                <Text style={S.modeWhen}>{mode.when}</Text>
                <Text style={S.modeDesc}>{mode.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Three-step path diagram */}
        <Text style={S.pathLabel}>The Three-Step Path</Text>
        <View style={S.pathContainer}>

          {/* Step 1 */}
          <View style={S.pathStep}>
            <Text style={S.stepNumber}>Step 1</Text>
            <Text style={S.stepTitle}>Orient</Text>
            <Text style={S.stepPages}>Sections I–II</Text>
            <Text style={S.stepDesc}>Understand the lens before the data.</Text>
          </View>

          {/* Divider */}
          <View style={{
            width: 0.5,
            backgroundColor: C.base,
            opacity: 0.15,
          }} />

          {/* Step 2 */}
          <View style={S.pathStep}>
            <Text style={S.stepNumber}>Step 2</Text>
            <Text style={S.stepTitle}>Locate</Text>
            <Text style={S.stepPages}>Sections III–VI</Text>
            <Text style={S.stepDesc}>Find the dimension most relevant to your question.</Text>
          </View>

          {/* Divider */}
          <View style={{
            width: 0.5,
            backgroundColor: C.base,
            opacity: 0.15,
          }} />

          {/* Step 3 */}
          <View style={S.pathStep}>
            <Text style={S.stepNumber}>Step 3</Text>
            <Text style={S.stepTitle}>Apply</Text>
            <Text style={S.stepPages}>Lived experience</Text>
            <Text style={S.stepDesc}>Test the insight. Adjust. Return when something shifts.</Text>
          </View>

        </View>

      </View>

      {/* Footer */}
      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNumber} render={({ pageNumber }) => pageNumber} />
      </View>

    </Page>
  );
}
