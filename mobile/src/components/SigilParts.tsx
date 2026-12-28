import { Circle, Defs, Ellipse, G, Line, Polygon, RadialGradient, Stop } from 'react-native-svg';
import { pointsAttr, SIGIL_CENTER, type Point, type SigilGeometry } from '@/lib/sigil';
import { gemFacets, litEdges, shade } from '@/lib/sigilMetal';
import { colors } from '@/theme/tokens';

/**
 * The pieces of the Sigil: blades, beams, stones and gem. My Chart draws them all at once (Sigil.tsx); the first
 * launch sets them on the dial one at a time (intro/IntroDial.tsx). One set of drawings, so the two always match.
 */
const C = SIGIL_CENTER;

/** A bent wire: its shadow on the dial, its body, and the bright line along the side that faces the lamp. */
function Wire({ points, width, body, bright }: { points: Point[]; width: number; body: string; bright: string }) {
  return (
    <G>
      <Polygon points={pointsAttr(points.map((p) => ({ x: p.x + 0.7, y: p.y + 1.3 })))} fill="none" stroke="#000000" strokeOpacity={0.5} strokeWidth={width} strokeLinejoin="round" />
      <Polygon points={pointsAttr(points)} fill="none" stroke={body} strokeWidth={width} strokeLinejoin="round" />
      {litEdges(points).map((e, i) => (
        <Line
          key={i} x1={e.litFrom.x} y1={e.litFrom.y} x2={e.litTo.x} y2={e.litTo.y}
          stroke={bright} strokeOpacity={0.12 + 0.88 * e.shine} strokeWidth={width * 0.36} strokeLinecap="round"
        />
      ))}
    </G>
  );
}

/** Road: one emerald blade for each step of the Life Path, the largest underneath. `count` shows only the first few. */
export function Blades({ triangles, count }: { triangles: SigilGeometry['triangles']; count?: number }) {
  return (
    <>
      {triangles.slice(0, count).reverse().map((t, i) => (
        <Wire key={triangles.length - i} points={t.points} width={1.85} body={shade('#22A05C', 0.62 + 0.42 * t.opacity)} bright="#B4F7D1" />
      ))}
    </>
  );
}

/** Stoplight: the beams between the Sun, Moon and Rising. */
export function Beams({ chords }: { chords: SigilGeometry['chords'] }) {
  return (
    <>
      {chords.map((c, i) => (
        <G key={i}>
          {[[7, 0.07], [4.4, 0.11], [2.3, 0.24]].map(([w, o]) => (
            <Line key={w} x1={c.from.x} y1={c.from.y} x2={c.to.x} y2={c.to.y} stroke="#E8463F" strokeOpacity={o} strokeWidth={w} strokeLinecap="round" />
          ))}
          <Line x1={c.from.x} y1={c.from.y} x2={c.to.x} y2={c.to.y} stroke="#FF9F8F" strokeOpacity={0.95} strokeWidth={0.75} />
        </G>
      ))}
    </>
  );
}

/** The colors every stone is cut from. Goes inside a <Defs>. */
export function StoneDefs({ id }: { id: string }) {
  return (
    <>
      <RadialGradient id={`${id}glow`}>
        <Stop offset="0" stopColor="#E8463F" stopOpacity={0.55} />
        <Stop offset="1" stopColor="#E8463F" stopOpacity={0} />
      </RadialGradient>
      <RadialGradient id={`${id}ruby`} cx="62%" cy="70%" rx="75%" ry="75%">
        <Stop offset="0" stopColor="#FF6A5E" />
        <Stop offset="0.45" stopColor="#C8332F" />
        <Stop offset="1" stopColor="#4A0D0E" />
      </RadialGradient>
      <RadialGradient id={`${id}hollow`} cx="50%" cy="50%" rx="50%" ry="50%">
        <Stop offset="0" stopColor="#1A0607" />
        <Stop offset="0.62" stopColor="#3A0C0D" />
        <Stop offset="1" stopColor="#D8443E" />
      </RadialGradient>
    </>
  );
}

type Planet = SigilGeometry['planets'][number];
/** The stones are drawn a little larger than the plan, and their glow reaches this much further. */
const STONE = 1.35;
const GLOW = 2.4;
/** How far a stone and its glow reach from their middle, in Sigil units. */
export const stoneReach = (r: number) => r * STONE * GLOW;

export function Stone({ planet: p, id }: { planet: Planet; id: string }) {
  const r = p.r * STONE;
  return (
    <G>
      <Circle cx={p.at.x} cy={p.at.y} r={r * GLOW} fill={`url(#${id}glow)`} />
      <Circle cx={p.at.x + 0.4} cy={p.at.y + 1} r={r + 1.6} fill="#000000" fillOpacity={0.5} />
      <Circle cx={p.at.x} cy={p.at.y} r={r + 1.2} fill="#7A5A1E" stroke="#F0CF7A" strokeWidth={0.5} />
      {/* The Rising is a hollow stone, so it is told from the Sun and Moon by shape as well as size. */}
      <Circle cx={p.at.x} cy={p.at.y} r={r} fill={`url(#${id}${p.name === 'Rising' ? 'hollow' : 'ruby'})`} />
      <Ellipse cx={p.at.x - r * 0.32} cy={p.at.y - r * 0.42} rx={r * 0.3} ry={r * 0.2} fill="#FFFFFF" fillOpacity={0.85} />
    </G>
  );
}

/** How far the Vehicle's frame, gem and glow reach from the center, in Sigil units. */
export const GEM_REACH = 38;

/** Vehicle: the amber frame and gem sized by the two profile lines, with the mark of the Type. */
export function Gem({ geometry: g, id }: { geometry: Pick<SigilGeometry, 'outerDiamond' | 'innerDiamond' | 'centre'>; id: string }) {
  return (
    <>
      <Defs>
        <RadialGradient id={`${id}amber`}>
          <Stop offset="0" stopColor={colors.vehicle} stopOpacity={0.5} />
          <Stop offset="1" stopColor={colors.vehicle} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={C} cy={C} r={26} fill={`url(#${id}amber)`} />
      <Wire points={g.outerDiamond} width={2} body="#B97F22" bright="#FFE3A6" />
      {gemFacets(g.innerDiamond).map((f, i) => <Polygon key={i} points={pointsAttr(f.points)} fill={shade('#F6B443', f.light)} />)}
      <Polygon points={pointsAttr(g.innerDiamond)} fill="none" stroke="#FFDF9E" strokeWidth={0.6} strokeLinejoin="round" />
      {g.centre === 'dot' || g.centre === 'dotRing' ? <Circle cx={C} cy={C} r={1.9} fill={colors.obsidian} /> : null}
      {g.centre === 'dotRing' ? <Circle cx={C} cy={C} r={3.9} fill="none" stroke={colors.obsidian} strokeWidth={0.95} /> : null}
      {g.centre === 'ring' ? <Circle cx={C} cy={C} r={3.2} fill="none" stroke={colors.obsidian} strokeWidth={1.1} strokeDasharray="1.2 1.6" /> : null}
      {g.centre === 'bar' ? <Line x1={C - 3.6} y1={C} x2={C + 3.6} y2={C} stroke={colors.obsidian} strokeWidth={1.8} /> : null}
      {g.centre === 'tick' ? <Line x1={C} y1={C - 3.6} x2={C} y2={C + 3.6} stroke={colors.obsidian} strokeWidth={1.8} /> : null}
    </>
  );
}
