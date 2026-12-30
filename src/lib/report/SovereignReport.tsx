/**
 * T3D Base Report — Complete 46-Page Document
 *
 * Section 1 — Arrival              (Pages 1–4)   ✅
 * Section 2 — Your Coordinates     (Pages 5–9)   ✅
 * Section 3 — The Vehicle          (Pages 10–17) ✅
 * Section 4 — The Road             (Pages 18–25) ✅
 * Section 5 — The Stoplight        (Pages 26–35) ✅
 * Section 6 — Sovereign OS         (Pages 36–41) ✅
 * Section 7 — Integration & Close  (Pages 42–46) ✅
 */

import React from 'react';
import { Document } from '@react-pdf/renderer';

// Section 1
import Page1Cover  from './section1/Page1Cover';
import Page2Note   from './section1/Page2Note';
import Page3HowTo  from './section1/Page3HowTo';
import Page4Lens   from './section1/Page4Lens';

// Section 2
import Page5Dashboard        from './section2/Page5Dashboard';
import Page6PersonalMap      from './section2/Page6PersonalMap';
import PageSynthesis         from './section2/PageSynthesis';
import Page7DecisionProtocol from './section2/Page7DecisionProtocol';
import Page8CurrentSeason    from './section2/Page8CurrentSeason';
import Page9SevenDay         from './section2/Page9SevenDay';

// Section 3
import Page10VehicleDivider  from './section3/Page10VehicleDivider';
import PageBodygraph     from './section3/PageBodygraph';
import Page11TypeStrategy    from './section3/Page11TypeStrategy';
import Page12Authority       from './section3/Page12Authority';
import Page13Profile         from './section3/Page13Profile';
import { Page14DefinedStrengths } from './section3/Page14DefinedStrengths';
import Page15OpenTerrain     from './section3/Page15OpenTerrain';
import Page16Friction        from './section3/Page16Friction';
import Page17VehiclePractice from './section3/Page17VehiclePractice';

// Section 4
import Page18RoadDivider      from './section4/Page18RoadDivider';
import Page19LifePath         from './section4/Page19LifePath';
import Page20BirthdayAttitude from './section4/Page20BirthdayAttitude';
import Page21InnerDrivers     from './section4/Page21InnerDrivers';
import Page22Pinnacles        from './section4/Page22Pinnacles';
import { Page23Challenges, Page24RoadFriction, Page25RoadPractice } from './section4/Pages23to25';

// Section 5
import Page26StoplightDivider from './section5/Page26StoplightDivider';
import Page33TwoSkyFieldPractice from './section5/Page33TwoSkyFieldPractice';
import Page32StoplightFriction   from './section5/Page32StoplightFriction';
import Page31RulerElementsArenas from './section5/Page31RulerElementsArenas';
import Page31bTimeLord           from './section5/Page31bTimeLord';
import Page31cActivatedYear      from './section5/Page31cActivatedYear';
import Page30StoplightSynthesis from './section5/Page30StoplightSynthesis';
import Page29DualLensProtocol   from './section5/Page29DualLensProtocol';
import Page28SiderealBigThree  from './section5/Page28SiderealBigThree';
import PageBirthChart from './section5/PageBirthChart';
import Page27TropicalBigThree from './section5/Page27TropicalBigThree';

// Section 6
import Page34SOSDivider  from './section6/Page34SOSDivider';
import Page35Decisions   from './section6/Page35Decisions';
import { Page36CreativeWork, Page37Relate,
         Page38Recalibration, Page39SevenDay } from './section6/Pages36to39';

// Section 7
import Page40NavigationCard   from './section7/Page40NavigationCard';
import { Page41Leave, Page42Keep } from './section7/Pages41to42';
import Page43DataNotes        from './section7/Page43DataNotes';
import Page44ClosingLetter    from './section7/Page44ClosingLetter';

import type { ReportData } from './tokens';

interface Props { data: ReportData; }

/**
 * The Base Report's pages in three groups, so the bound Sovereign Report can put the back matter (Navigation Card,
 * Leave, Keep, Data Notes) and the Closing Letter after Book Two, while the Base Report on its own keeps its order.
 */
export function basePageGroups(data: ReportData) {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const body = [
    // ── SECTION 1: ARRIVAL ───────────────────────────────────── Pages 1–4
    <Page1Cover key="b1" data={data} />,
    <Page2Note key="b2" data={data} />,
    <Page3HowTo key="b3" />,
    <Page4Lens key="b4" />,
    // ── SECTION 2: YOUR COORDINATES ──────────────────────────── Pages 5–9
    <Page5Dashboard key="b5" data={data} />,
    <Page6PersonalMap key="b6" data={data} />,
    <PageSynthesis key="b6s" data={data as any} />,
    <Page7DecisionProtocol key="b7" data={data} />,
    <Page8CurrentSeason key="b8" data={data} />,
    <Page9SevenDay key="b9" data={data} />,
    // ── SECTION 3: THE VEHICLE ──────────────────────────────── Pages 10–17
    <Page10VehicleDivider key="b10" data={data} />,
    <PageBodygraph key="b10b" data={data} />,
    <Page11TypeStrategy key="b11" data={data} />,
    <Page12Authority key="b12" data={data} />,
    <Page13Profile key="b13" data={data} />,
    <Page14DefinedStrengths key="b14" data={data} />,
    <Page15OpenTerrain key="b15" data={data} />,
    <Page16Friction key="b16" data={data} />,
    <Page17VehiclePractice key="b17" data={data} />,
    // ── SECTION 4: THE ROAD ─────────────────────────────────── Pages 18–25
    <Page18RoadDivider key="b18" data={data} />,
    <Page19LifePath key="b19" data={data} />,
    <Page20BirthdayAttitude key="b20" data={data} />,
    <Page21InnerDrivers key="b21" data={data} />,
    <Page22Pinnacles key="b22" data={data} />,
    <Page23Challenges key="b23" data={data} />,
    <Page24RoadFriction key="b24" data={data} />,
    <Page25RoadPractice key="b25" data={data} />,
    // ── SECTION 5: THE STOPLIGHT ────────────────────────────── Pages 26–35
    <Page26StoplightDivider key="b26" data={data} />,
    ...(data.wheel ? [<PageBirthChart key="b26b" data={data} />] : []),
    <Page27TropicalBigThree key="b27" data={data} />,
    <Page28SiderealBigThree key="b28" data={data as any} />,
    <Page29DualLensProtocol key="b29" />,
    <Page30StoplightSynthesis key="b30" data={data as any} />,
    <Page31RulerElementsArenas key="b31" data={data as any} />,
    <Page31bTimeLord key="b31b" data={data} />,
    <Page31cActivatedYear key="b31c" data={data} />,
    <Page32StoplightFriction key="b32" data={data} />,
    <Page33TwoSkyFieldPractice key="b33" />,
    // ── SECTION 6: SOVEREIGN OS ─────────────────────────────── Pages 36–41
    <Page34SOSDivider key="b34" data={data} />,
    <Page35Decisions key="b35" data={data} />,
    <Page36CreativeWork key="b36" data={data} />,
    <Page37Relate key="b37" data={data} />,
    <Page38Recalibration key="b38" data={data} />,
    <Page39SevenDay key="b39" data={data} />,
  ];
  // ── SECTION 7: INTEGRATION & CLOSE ─────────────────────── Pages 42–46
  const backMatter = [
    <Page40NavigationCard key="b40" data={data} />,
    <Page41Leave key="b41" data={data} />,
    <Page42Keep key="b42" data={data} />,
    <Page43DataNotes key="b43" data={data} />,
  ];
  const closingLetter = <Page44ClosingLetter key="b44" data={data} />;
  /* eslint-enable @typescript-eslint/no-explicit-any */
  return { body, backMatter, closingLetter };
}

export function SovereignReport({ data }: Props) {
  const { body, backMatter, closingLetter } = basePageGroups(data);
  return (
    <Document
      title={`T3D Base Report — ${data.firstName} ${data.lastName}`}
      author="T3D Studio"
      subject="Sovereign Navigation Report — Human Design, Numerology & Astrology"
      keywords="Human Design, Numerology, Astrology, T3D, Base Report"
      creator="3dimensions.guide"
      producer="@react-pdf/renderer"
    >
      {body}
      {backMatter}
      {closingLetter}
    </Document>
  );
}
