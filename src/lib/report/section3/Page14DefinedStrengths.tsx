/**
 * Page 14 — Your Defined Strengths
 * 2–3 lived capacities from consistently defined centers/channels.
 * Organized by capacity, not by center list.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import { CENTER_CAPACITIES } from './hd-content';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';

const S14 = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40,},
  sectionTag: {
    fontFamily: F.sans, fontSize: 8.5, fontWeight: 500,
    letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8,
  },
  heading: {
    fontFamily: F.display, fontSize: 22, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 8,
  },
  subheading: {
    fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint,
    lineHeight: 1.5, marginBottom: 20, maxWidth: 380,
  },
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  // Capacity cards
  capacityList: { flexDirection: 'column', gap: 0 },
  capacityCard: {
    paddingVertical: 18, paddingHorizontal: 0,
    borderBottomWidth: 0.5, borderBottomColor: C.base, borderBottomStyle: 'solid',
    flexDirection: 'row', gap: 14,
  },
  capacityCardLast: {
    paddingVertical: 18, paddingHorizontal: 0, flexDirection: 'row', gap: 14,
  },
  capacityBar: { width: 2, flexShrink: 0, backgroundColor: C.amber, borderRadius: 1 },
  capacityBody: { flex: 1, gap: 6 },
  capacityTitle: {
    fontFamily: F.display, fontSize: 15, fontWeight: 400, color: C.base, lineHeight: 1.15,
  },
  capacityDesc: {
    fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.base, lineHeight: 1.5, opacity: 0.85,
  },
  capacityCenters: {
    fontFamily: F.sans, fontSize: 7, fontWeight: 400, letterSpacing: 1.2,
    color: C.parchmentFaint, textTransform: 'uppercase', marginTop: 2,
  },

  // Note
  note: {
    marginTop: 20, paddingTop: 14,
    borderTopWidth: 0.5, borderTopColor: C.base, borderTopStyle: 'solid',
  },
  noteText: {
    fontFamily: F.display, fontSize: 10.5, fontWeight: 400, fontStyle: 'italic',
    color: C.base, lineHeight: 1.5, opacity: 0.65,
  },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint },
});

const CENTER_DISPLAY: Record<string, string> = {
  head: 'Head', ajna: 'Ajna', throat: 'Throat', g_center: 'Identity',
  heart: 'Heart', sacral: 'Sacral', solar_plexus: 'Solar Plexus', spleen: 'Spleen', root: 'Root',
};

interface Page14Props {
  data: Pick<ReportData, 'hdDefinedCenters' | 'hdType'>;
}

export function Page14DefinedStrengths({ data }: Page14Props) {
  // Map defined centers to capacity objects — deduplicate and limit to 3
  const seen = new Set<string>();
  const capacities = data.hdDefinedCenters
    .map(center => ({ center, capacity: CENTER_CAPACITIES[center] }))
    .filter(({ capacity }) => {
      if (!capacity || seen.has(capacity.title)) return false;
      seen.add(capacity.title);
      return true;
    })
    .slice(0, 3)
    .map(({ center, capacity }) => ({
      ...capacity!,
      centerLabel: CENTER_DISPLAY[center] ?? center,
    }));

  // A Reflector has no defined Centers, so the page says what is true for them instead.
  const isReflector = capacities.length === 0;
  if (isReflector) {
    capacities.push({
      title: 'No Fixed Centers',
      description: 'You are a Reflector: all nine of your Centers are open. Nothing here is missing. Where other people carry a fixed pattern into every room, you take in the room itself, and show its people how they are really doing.',
      centers: [],
      centerLabel: 'All Nine Centers — Open',
    });
    capacities.push({
      title: 'What Is Consistent',
      description: 'Your rhythm. Over about twenty-eight days the Moon passes through every gate, and it moves through your chart in the same order each month. The people and places you return to do the rest, so choosing them well is the strongest thing you can do.',
      centers: [],
      centerLabel: 'The Lunar Cycle',
    });
  }

  return (
    <Page size="LETTER" style={S14.page}>
      <TechnicalLines />

      <View style={S14.amberLine} />
      <View style={S14.content}>
        <Text style={S14.sectionTag}>Section III — The Vehicle</Text>
        <Text style={S14.heading}>{isReflector ? 'Your Open Design' : 'Your Defined Strengths'}</Text>
        <Text style={S14.subheading}>
          {isReflector
            ? 'Most people have a few defined Centers that stay the same everywhere. You have none, and that is the design.'
            : 'These are your consistent capacities — what you reliably bring into every room, regardless of the environment or the people around you.'}
        </Text>
        <View style={S14.headingRule} />

        <View style={S14.capacityList}>
          {capacities.map((cap, i) => (
            <View key={cap.title} style={i === capacities.length - 1 ? S14.capacityCardLast : S14.capacityCard}>
              <View style={[S14.capacityBar, { height: 52 }]} />
              <View style={S14.capacityBody}>
                <Text style={S14.capacityTitle}>{cap.title}</Text>
                <Text style={S14.capacityDesc}>{cap.description}</Text>
                <Text style={S14.capacityCenters}>{isReflector ? cap.centerLabel : `${cap.centerLabel} Center — Defined`}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={S14.note}>
          <Text style={S14.noteText}>
            {isReflector
              ? 'If a place feels wrong, believe it. For a Reflector, the right surroundings are not a luxury. They are where your clarity comes from.'
              : 'Defined centers are not achievements — they are your baseline. You don\'t have to try to express these qualities. They express themselves whether or not you intend them to.'}
          </Text>
        </View>
      </View>

      <View style={S14.footer} fixed>
        <Text style={S14.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S14.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
