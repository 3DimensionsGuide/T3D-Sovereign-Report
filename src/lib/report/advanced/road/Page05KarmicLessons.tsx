/**
 * Advanced Sovereign Report — Road Section — Your Karmic Lessons
 *
 * Deepens the base report's brief Karmic Lessons treatment into a full page:
 * the calculation mechanism (KARMIC_LESSONS_MECHANISM), then a card per
 * missing digit found in the reader's full birth name, each with its own
 * theme and a concrete ongoing practice (KARMIC_LESSON_CONTENT in
 * road-content.ts).
 *
 * Karmic Lessons is array-valued (karmicLessons: number[]) rather than a
 * single number — a person can have zero, one, or several missing digits —
 * so this page has three states: no full name on file, zero lessons (every
 * digit 1–9 present in the name — a real and worth-naming result, not a
 * placeholder), and one-or-more lesson cards stacked vertically.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../../shared/PageComponents';
import { C, F, PAGE } from '../../tokens';
import { KARMIC_LESSONS_MECHANISM, KARMIC_LESSON_CONTENT } from './road-content';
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
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  mechanismBlock: { marginBottom: 14, gap: 5 },
  mechanismLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.emeraldInk,
  },
  mechanismText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.45, },

  lessonsStack: { gap: 8 },
  lessonCard: {
    flexDirection: 'row', gap: 14,
    padding: 11, ...BOX,
  },
  lessonNumberWrap: { width: 34, alignItems: 'center' },
  lessonNumber: { fontFamily: F.display, fontSize: 24, fontWeight: 700, color: C.emeraldInk, lineHeight: 1.0 },
  lessonBody: { flex: 1, gap: 5 },
  lessonTheme: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.5, },
  practiceRow: { flexDirection: 'row', gap: 6, paddingTop: 6, borderTopWidth: 0.5, borderTopColor: 'rgba(13,13,14,0.08)' },
  practiceLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.emeraldInk, width: 62,
  },
  practiceText: { flex: 1, fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.45, },

  // Zero-lessons state
  clearBlock: {
    padding: 20, ...BOX, gap: 8,
  },
  clearTitle: { fontFamily: F.display, fontSize: 14, fontWeight: 400, color: C.base, lineHeight: 1.2 },
  clearText: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.55, },

  sourceCard: {
    padding: 11, marginTop: 10, ...BOX,
  },
  sourceLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.emeraldInk, marginBottom: 4,
  },
  sourceText: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.5, },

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

interface Props {
  data: Pick<ReportData, 'karmicLessons' | 'hasFullName' | 'firstName'>;
}

export default function Page05KarmicLessons({ data }: Props) {
  const lessons = data.karmicLessons ?? [];

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.emeraldLine} />
      <View style={S.content}>
        <View fixed>
          <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Road" sovereign="Book Two · The Road" /></Text>
          <Text style={S.heading}>Your Karmic Lessons</Text>
        </View>
        <Text style={S.subheading}>
          Not every energy is handed to you at birth. What&rsquo;s missing from your name is its
          own kind of information — the specific ground you&rsquo;re here to build on purpose.
        </Text>
        <View style={S.headingRule} />

        <View style={S.mechanismBlock}>
          <Text style={S.mechanismLabel}>How These Are Found</Text>
          <Text style={S.mechanismText}>{KARMIC_LESSONS_MECHANISM}</Text>
        </View>

        {!data.hasFullName ? (
          <View style={S.missingBlock}>
            <Text style={S.missingTitle}>This Layer Requires Your Full Birth Name</Text>
            <Text style={S.missingText}>
              Your Karmic Lessons are found by checking every letter of your full birth name, as
              it appears on your birth certificate, for which digits 1–9 never appear. Add it at
              3dimensions.guide to unlock this page.
            </Text>
          </View>
        ) : lessons.length === 0 ? (
          <View style={S.clearBlock}>
            <Text style={S.clearTitle}>No Missing Digits</Text>
            <Text style={S.clearText}>
              Every digit from 1 through 9 appears somewhere in your full birth name. You weren&rsquo;t
              handed a specific gap to build on purpose here — the lessons this life asks of you
              are running through other layers of your chart instead.
            </Text>
          </View>
        ) : (
          <View style={S.lessonsStack}>
            {lessons.map((n) => {
              const c = KARMIC_LESSON_CONTENT[n];
              if (!c) return null;
              return (
                <View style={S.lessonCard} key={n} wrap={false}>
                  <View style={S.lessonNumberWrap}>
                    <Text style={S.lessonNumber}>{n}</Text>
                  </View>
                  <View style={S.lessonBody}>
                    <Text style={S.lessonTheme}>{c.theme}</Text>
                    <View style={S.practiceRow}>
                      <Text style={S.practiceLabel}>Practice</Text>
                      <Text style={S.practiceText}>{c.practice}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {data.hasFullName && (
          <View style={S.sourceCard} wrap={false}>
            <Text style={S.sourceLabel}>Where This Comes From</Text>
            <Text style={S.sourceText}>
              Every letter of your full birth name converts to a Pythagorean digit 1–9. A Karmic
              Lesson is any digit that never once appears — an energy your name doesn&rsquo;t supply
              automatically, and one you can still fully develop through deliberate practice.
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
