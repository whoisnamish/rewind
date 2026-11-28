import type { Source } from '@/lib/schema/case';
import type { VisibleEvidence } from '@/lib/player/visibility';
import { formatDate } from '@/lib/player/visibility';

const KIND_LABEL: Record<VisibleEvidence['kind'], string> = {
  financial: 'Filing',
  competitor: 'Competitor',
  market: 'Market',
  event: 'Event',
};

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
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="t-eyebrow text-label-2">{KIND_LABEL[e.kind]}</span>
        <span aria-hidden="true" className="text-label-3">·</span>
        <time className="t-footnote tabular text-label-2" dateTime={e.date}>
          {formatDate(e.date, 'short')}
        </time>
        {isNew && <span className="t-caption rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">New</span>}
        {e.estimate && <span className="t-caption rounded-full bg-warn-soft px-2 py-0.5 font-semibold text-warn">Estimate</span>}
        {reveal && e.redHerring && <span className="t-caption rounded-full bg-loses-soft px-2 py-0.5 font-semibold text-loses">Red herring</span>}
      </div>
      <h3 id={`ev-${e.id}`} className="t-headline">
        {e.headline}
      </h3>
      {e.stat && (
        <p className="mt-3 flex items-baseline gap-2">
          <span className="tabular text-[1.75rem] font-semibold leading-none tracking-[-0.02em]">{e.stat.value}</span>
          <span className="t-footnote text-label-2">{e.stat.label}</span>
        </p>
      )}
      <p className="t-callout mt-2 text-label-2">{e.body}</p>
      {reveal && e.redHerring && e.whyItMisleads && <p className="t-subhead mt-2 text-loses">{e.whyItMisleads}</p>}
      <p className="t-footnote mt-3 text-label-2">
        <span className="sr-only">Source: </span>
        {e.sources.map((id, i) => {
          const s = sources.get(id);
          if (!s) return null;
          return (
            <span key={id}>
              {i > 0 && '; '}
              {s.url ? (
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-2 hover:underline">
                  {s.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                s.title
              )}
              <span className="text-label-3">, {s.publisher}</span>
            </span>
          );
        })}
      </p>
    </article>
  );
}
