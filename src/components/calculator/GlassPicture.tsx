/**
 * The cast glass from the app: the person's own Bodygraph with its defined Centers and channels lit, their Life Path
 * number, or their Sun sign. Decorative, because the words under it say everything it shows.
 */
import Image from 'next/image';
import { GLASS_H, GLASS_W, LIGHT_ORDER, LIT_CENTER } from '@/lib/app/glassChart';

/** The light round a channel: many faint widths, so it fades smoothly instead of showing rings. */
const HALO = [22, 19.5, 17, 14.5, 12.5, 10.5, 8.5, 7, 5.5];

function Plate({ name }: { name: string }) {
  // Already small WebP files, drawn at one size, so there is nothing for the image service to do.
  return <Image src={`/glass/${name}.webp`} alt="" width={GLASS_W} height={GLASS_H} unoptimized loading="eager" className="glass__plate" />;
}

export function GlassBody({ centers, channels }: { centers: string[]; channels: string[] }) {
  return (
    <div className="glass" aria-hidden="true">
      <div className="glass__sheet">
        <Plate name="body" />
        {channels.length > 0 && (
          <svg className="glass__wires" viewBox={`0 0 ${GLASS_W} ${GLASS_H}`} fill="none" strokeLinecap="round">
            {HALO.map((w) => channels.map((d) => <path key={`${w}${d}`} d={d} stroke="#F0A62E" strokeOpacity={0.055} strokeWidth={w} />))}
            {channels.map((d) => <path key={d} d={d} stroke="#FFC76E" strokeWidth={3.8} />)}
          </svg>
        )}
        {LIGHT_ORDER.map((id, turn) => {
          const spot = LIT_CENTER[id];
          if (!spot || !centers.includes(id)) return null;
          const [x, y, w, h] = spot;
          return (
            <Image
              key={id} src={`/glass/lit-${id}.webp`} alt="" width={w} height={h} unoptimized loading="eager" className="glass__lit"
              style={{
                left: `${(x / GLASS_W) * 100}%`, top: `${(y / GLASS_H) * 100}%`, width: `${(w / GLASS_W) * 100}%`, height: `${(h / GLASS_H) * 100}%`,
                animationDelay: `${300 + turn * 100}ms`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

/** A Life Path number ("n5") or a Sun sign ("aries"). */
export function GlassShape({ name }: { name: string }) {
  return <div className="glass" aria-hidden="true"><div className="glass__sheet"><Plate name={name} /></div></div>;
}
