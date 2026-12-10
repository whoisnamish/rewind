import { GlassCard } from '@/components/liquid-glass/glass-card';
import { IconTile, type IconName } from './Icon';

export type MarqueeItem = { title: string; body: string; icon: IconName };

/**
 * A row of cards that loops left to right. Pauses on hover or keyboard focus,
 * and under reduced motion becomes a plain wrapped grid (see globals.css).
 * The second run is a visual copy only, hidden from screen readers.
 */
export function Marquee({ items, label }: { items: MarqueeItem[]; label: string }) {
  const run = (dup: boolean) => (
    <ul className={`flex shrink-0 gap-4 pr-4 ${dup ? 'marquee-dup' : ''}`} aria-hidden={dup || undefined} aria-label={dup ? undefined : label}>
      {items.map((it) => (
        <li key={it.title} className="w-[19rem] shrink-0"><GlassCard className="flex items-start gap-4 p-5 h-full rounded-[22px]">
          <IconTile name={it.icon} />
          <div>
            <p className="t-headline">{it.title}</p>
            <p className="t-subhead mt-1 text-label-2">{it.body}</p>
          </div>
        </GlassCard></li>
      ))}
    </ul>
  );
  return (
    <div className="marquee -mx-4 py-3 sm:-mx-6">
      <div className="marquee-track" style={{ ['--marquee-dur' as string]: `${items.length * 6}s` }}>
        {run(false)}
        {run(true)}
      </div>
    </div>
  );
}
