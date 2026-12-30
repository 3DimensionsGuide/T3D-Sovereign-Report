/**
 * What's Inside — the contents page of every report, right after the cover. (The Sovereign Report had it first; the Base
 * and Advanced Reports got theirs on December 30, 2026.)
 *
 * Lists every section, each line linked to where that section starts (and the same sections appear in a PDF viewer's
 * bookmarks sidebar). No page numbers: a page that runs long moves every page after it, so the reports name sections
 * instead of numbering them.
 */

import React from 'react';
import { Page, View, Text, Link, StyleSheet } from '@react-pdf/renderer';
import { TechnicalLines } from '../shared/PageComponents';
import { SOVEREIGN_FOOTER } from '../shared/edition';
import { SECTION, type SectionKey } from '../shared/sections';
import { C, F, PAGE } from '../tokens';

const GOLD_INK = '#9A7A2A';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  topRule: { position: 'absolute', top: 18.75, left: PAGE.marginH, flexDirection: 'row', width: 96, height: 2.5 },
  seg: { flex: 1, height: 2 },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40 },
  tag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 24, color: C.base, lineHeight: 1.15, marginBottom: 8 },
  sub: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginBottom: 18, maxWidth: 420 },
  rule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 14 },
  book: { fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 2.2, color: GOLD_INK, textTransform: 'uppercase', marginTop: 12, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'baseline', paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: 'rgba(13,13,14,0.08)', textDecoration: 'none' },
  dot: { width: 5, height: 5, borderRadius: 2.5, marginRight: 10, marginBottom: 1 },
  label: { width: 64, fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  title: { width: 210, fontFamily: F.display, fontSize: 13, color: C.base },
  what: { flex: 1, fontFamily: F.sans, fontSize: 9, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.4 },
  // One book alone leaves room on the page, so its lines stand further apart.
  roomyRow: { paddingVertical: 9.5 },
  roomyBook: { marginTop: 18, marginBottom: 6 },
  // The Advanced Report has four sections, so each can say what is in it.
  tall: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 17, borderBottomWidth: 0.5, borderBottomColor: 'rgba(13,13,14,0.12)', textDecoration: 'none' },
  tallDot: { width: 7, height: 7, borderRadius: 3.5, marginRight: 12, marginTop: 9 },
  tallTitle: { fontFamily: F.display, fontSize: 18, color: C.base, lineHeight: 1.25 },
  tallWhat: { fontFamily: F.sans, fontSize: 10.5, color: '#4A4A48', lineHeight: 1.55, marginTop: 5 },
  tallLabel: { width: 76, fontFamily: F.sans, fontSize: 9, fontWeight: 500, color: C.parchmentFaint, marginTop: 7 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint },
});

type Entry = { key: SectionKey; label: string; title: string; what: string; dot?: string; pages?: string };

const GLANCE: Entry = { key: 'glance', label: 'Start here', title: 'You, at a Glance', what: 'What each lens found, on one page.', pages: 'Your main results from all three lenses, on one page.' };
const BOOK_ONE: Entry[] = [
  { key: 'arrival', label: 'Section I', title: 'Arrival', what: 'A note to you, and how to read this guide.' },
  { key: 'coordinates', label: 'Section II', title: 'Your Coordinates', what: 'Your map, your signature and your current season.' },
  { key: 'vehicle', label: 'Section III', title: 'The Vehicle', what: 'Human Design: how you are built to decide.', dot: C.amber },
  { key: 'road', label: 'Section IV', title: 'The Road', what: 'Numerology: the arc you are walking.', dot: C.emerald },
  { key: 'stoplight', label: 'Section V', title: 'The Stoplight', what: 'Astrology: the conditions around you.', dot: C.crimson },
  { key: 'sos', label: 'Section VI', title: 'The Sovereign Operating System', what: 'All three lenses, put to work.' },
];
/** Stands in for the Vehicle line, which is written for the reader. */
const VEHICLE_DEEP = 'vehicleDeep';
const BENEATH: Entry = { key: 'bookTwo', label: 'Opening', title: 'Beneath', what: 'Where the second book begins.' };
/** A Reflector has no channels, and only a split design has bridges. The line names only pages this reader has. */
const vehicleDeep = (channels: boolean, bridges: boolean): Entry => ({
  key: 'vehicleDeep', label: 'Section I', title: 'The Vehicle, Deepened', dot: C.amber,
  what: channels ? 'Your gates, channels, circuitry and Cross.' : 'Your gates, circuitry and Cross.',
  pages: `Your Definition, your Bodygraph gate by gate, ${channels ? 'your channels, ' : ''}${bridges ? 'the bridges you look for in others, ' : ''}your circuitry, your Incarnation Cross, your Godhead and your Variables.`,
});
const DEEPER: Entry[] = [
  { key: 'roadDeep', label: 'Section II', title: 'The Road, Deepened', what: 'Your name’s numbers, Pinnacles and Challenges.', dot: C.emerald,
    pages: 'Your Destiny number, your Soul Urge and Personality, your Hidden Passion, your Karmic Lessons, and all four Pinnacles and Challenges.' },
  { key: 'stoplightDeep', label: 'Section III', title: 'The Stoplight, Deepened', what: 'Every planet, and the transits you are in now.', dot: C.crimson,
    pages: 'Your personal, social and outer planets, the transits touching your chart now, and the next ones on their way.' },
  { key: 'integration', label: 'Section IV', title: 'The Integration', what: 'Which lens gets the final say.',
    pages: 'How the three lenses stack, which one decides, the common mistakes, and all of it read together for you.' },
];
const TO_KEEP: Entry[] = [
  { key: 'navigationCard', label: 'Card', title: 'Your Navigation Card', what: 'The one page to keep near your decisions.' },
  { key: 'leaveKeep', label: 'Reflection', title: 'Leave and Keep', what: 'Two pages to write on.' },
  { key: 'dataNotes', label: 'Notes', title: 'Data, Scope & Reference Notes', what: 'How your charts were calculated.' },
  { key: 'closingLetter', label: 'Letter', title: 'A Closing Letter', what: 'The last word.' },
];

function TallRow({ e }: { e: Entry }) {
  return (
    <Link src={`#${SECTION[e.key].id}`} style={S.tall}>
      <View style={[S.tallDot, { backgroundColor: e.dot ?? 'transparent' }]} />
      <Text style={S.tallLabel}>{e.label}</Text>
      <View style={{ flex: 1 }}>
        <Text style={S.tallTitle}>{e.title}</Text>
        <Text style={S.tallWhat}>{e.pages}</Text>
      </View>
    </Link>
  );
}

function Row({ e, roomy }: { e: Entry; roomy: boolean }) {
  return (
    <Link src={`#${SECTION[e.key].id}`} style={roomy ? [S.row, S.roomyRow] : S.row}>
      <View style={[S.dot, { backgroundColor: e.dot ?? 'transparent' }]} />
      <Text style={S.label}>{e.label}</Text>
      <Text style={S.title}>{e.title}</Text>
      <Text style={S.what}>{e.what}</Text>
    </Link>
  );
}

export type Contents = 'base' | 'advanced' | 'sovereign';

const PARTS: Record<Contents, { tag: string; sub: string; footer: string; groups: { name: string; entries: (Entry | typeof VEHICLE_DEEP)[] }[] }> = {
  base: {
    tag: 'The Base Report', sub: 'Six sections and the pages to keep. Tap any line to go straight to it.', footer: 'The Base Report',
    groups: [{ name: 'The Map', entries: [GLANCE, ...BOOK_ONE] }, { name: 'To Keep', entries: TO_KEEP }],
  },
  advanced: {
    tag: 'The Advanced Report', sub: 'Four sections. Tap any line to go straight to it.', footer: 'T3D Advanced Report',
    groups: [{ name: 'Beneath the Map', entries: [GLANCE, VEHICLE_DEEP, ...DEEPER] }],
  },
  sovereign: {
    tag: 'The Sovereign Report', sub: 'Two books and the pages to keep. Tap any line to go straight to it.', footer: SOVEREIGN_FOOTER,
    groups: [
      { name: 'Book One · The Map', entries: [GLANCE, ...BOOK_ONE] },
      { name: 'Book Two · Beneath', entries: [BENEATH, VEHICLE_DEEP, ...DEEPER] },
      { name: 'To Keep', entries: TO_KEEP },
    ],
  },
};

export default function ContentsPage({ report, channels = true, bridges = false }: { report: Contents; channels?: boolean; bridges?: boolean }) {
  const { tag, sub, footer, groups } = PARTS[report];
  const roomy = report !== 'sovereign';
  const line = (e: Entry | typeof VEHICLE_DEEP): Entry => (e === VEHICLE_DEEP ? vehicleDeep(channels, bridges) : e);
  return (
    <Page size="LETTER" style={S.page} bookmark="What's Inside">
      <TechnicalLines />
      <View style={S.topRule}>
        <View style={[S.seg, { backgroundColor: C.amber }]} />
        <View style={[S.seg, { backgroundColor: C.emerald }]} />
        <View style={[S.seg, { backgroundColor: C.crimson }]} />
      </View>

      <View style={S.content}>
        <Text style={S.tag}>{tag}</Text>
        <Text style={S.heading}>What&rsquo;s Inside</Text>
        <Text style={S.sub}>{sub}</Text>
        <View style={S.rule} />

        {groups.map((g) => (
          <React.Fragment key={g.name}>
            <Text style={roomy ? [S.book, S.roomyBook] : S.book}>{g.name}</Text>
            {g.entries.map(line).map((e) => (report === 'advanced' ? <TallRow key={e.key} e={e} /> : <Row key={e.key} e={e} roomy={roomy} />))}
          </React.Fragment>
        ))}
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}>{footer}</Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
