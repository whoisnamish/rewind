import type { CaseTeaser } from '@/lib/content/teaser';
import { formatDate } from '@/lib/player/visibility';

/**
 * The opening figure of a case in large yellow type, plus its checkpoint timeline
 * (diamonds are decisions). Built from the first checkpoint only, so nothing is spoiled.
 */
export function CaseVisual({ t, size = 'lg' }: { t: CaseTeaser; size?: 'lg' | 'md' }) {
  const big = size === 'lg';
  return (
    <div className={`relative flex h-full flex-col overflow-hidden rounded-2xl bg-surface-2 ${big ? 'p-6 sm:p-7' : 'p-5'}`} aria-hidden="true">
      <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,var(--glow-c),transparent)]" />
      <p className="t-caption tabular text-label-2">{formatDate(t.date, 'short')}</p>
      <p className={`${big ? 't-headline' : 't-subhead font-semibold'} mt-1`}>{t.headline}</p>
      {t.stat && (
        <div className={`${big ? 'my-6' : 'my-4'} flex flex-1 flex-col justify-center`}>
          <p className={`tabular figure-hi leading-[0.95] font-bold tracking-[-0.035em] ${big ? 'text-[clamp(3.5rem,8vw,6.5rem)]' : 'text-[clamp(2.5rem,5vw,3.75rem)]'}`}>{t.stat.value}</p>
          <p className="t-footnote mt-2 text-label-2">{t.stat.label}</p>
        </div>
      )}
      <CheckpointLine t={t} />
    </div>
  );
}

/** Dots for checkpoints and diamonds for decisions, along a single line. */
export function CheckpointLine({ t, active = 0 }: { t: CaseTeaser; active?: number }) {
  const n = t.timeline.length;
  const at = (i: number) => `calc(4px + (100% - 8px) * ${i / Math.max(1, n - 1)})`;
  return (
    <div className="mt-auto pt-2">
      <div className="relative h-4">
        <div className="absolute inset-x-1 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-separator" />
        <div className="absolute top-1/2 left-1 h-0.5 -translate-y-1/2 rounded-full bg-accent" style={{ width: `calc((100% - 8px) * ${active / Math.max(1, n - 1)})` }} />
        {t.timeline.map((cp, i) => (
          <span
            key={cp.id}
            className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 ${cp.decision ? 'h-3 w-3 rotate-45 rounded-[3px]' : 'h-2.5 w-2.5 rounded-full'} ${i <= active ? 'bg-accent' : 'bg-label-3'}`}
            style={{ left: at(i) }}
          />
        ))}
      </div>
      <div className="t-caption tabular mt-2 flex justify-between text-label-3">
        <span>{formatDate(t.timeline[0].date, 'month')}</span>
        <span>{n} checkpoints · {t.decisions} decisions</span>
      </div>
    </div>
  );
}
