import type { Source } from '@/lib/schema/case';
import type { VisibleEvidence } from '@/lib/player/visibility';
import { formatDate } from '@/lib/player/visibility';

export function EvidenceCard({
  e,
  sources,
  isNew,
  reveal,
}: {
  e: VisibleEvidence;
  sources: Map<string, Source>;
  isNew?: boolean;
  /** Only true in the debrief: shows red-herring notes. */
  reveal?: boolean;
}) {
  return (
    <article className="card p-4 sm:p-5" aria-labelledby={`ev-${e.id}`}>
      <div className="mb-1.5 flex flex-wrap items-center gap-2">
        <time className="t-caption tabular text-label-3" dateTime={e.date}>
          {formatDate(e.date, 'short')}
        </time>
        {isNew && <span className="t-caption rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">New</span>}
        {e.estimate && <span className="t-caption rounded-full bg-warn-soft px-2 py-0.5 font-semibold text-warn">Estimate</span>}
        {reveal && e.redHerring && <span className="t-caption rounded-full bg-loses-soft px-2 py-0.5 font-semibold text-loses">Red herring</span>}
        {/* Sources stay one click away as small numbered links, not a line of text. */}
        <span className="ml-auto flex gap-1">
          {e.sources.map((id, i) => {
            const s = sources.get(id);
            if (!s) return null;
            const label = `${s.title}, ${s.publisher}`;
            return s.url ? (
              <a key={id} href={s.url} target="_blank" rel="noopener noreferrer" title={label} className="t-caption pressable inline-flex min-h-6 items-center rounded-full bg-surface-2 px-2 font-semibold text-label-2 hover:text-accent">
                Source{e.sources.length > 1 ? ` ${i + 1}` : ''} ↗<span className="sr-only">: {label} (opens in a new tab)</span>
              </a>
            ) : (
              <span key={id} title={label} className="t-caption inline-flex min-h-6 items-center rounded-full bg-surface-2 px-2 font-semibold text-label-2">
                Source{e.sources.length > 1 ? ` ${i + 1}` : ''}<span className="sr-only">: {label}</span>
              </span>
            );
          })}
        </span>
      </div>
      <h3 id={`ev-${e.id}`} className="t-headline">
        {e.headline}
      </h3>
      {e.stat && (
        <p className="mt-3 flex items-baseline gap-2">
          <span className="tabular figure-hi text-[2.25rem] font-bold leading-none tracking-[-0.03em]">{e.stat.value}</span>
          <span className="t-footnote text-label-2">{e.stat.label}</span>
        </p>
      )}
      <p className="t-callout mt-2 text-label-2">{e.body}</p>
      {reveal && e.redHerring && e.whyItMisleads && <p className="t-subhead mt-2 text-loses">{e.whyItMisleads}</p>}
    </article>
  );
}
