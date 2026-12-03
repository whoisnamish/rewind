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
  const sourceLinks = e.sources.map((id, i) => {
    const src = sources.get(id);
    if (!src) return null;
    const label = `${src.title}, ${src.publisher}`;
    const text = `Source${e.sources.length > 1 ? ` ${i + 1}` : ''}`;
    return src.url ? (
      <a key={id} href={src.url} target="_blank" rel="noopener noreferrer" title={label} className="font-semibold text-accent underline-offset-2 hover:underline">
        {text} ↗<span className="sr-only">: {label} (opens in a new tab)</span>
      </a>
    ) : (
      <span key={id} title={label}>
        {text}
        <span className="sr-only">: {label}</span>
      </span>
    );
  });

  // A readable row, not a box: the number sits in its own column so the text keeps an even line length.
  return (
    <article className="grid gap-x-8 gap-y-3 py-7 first:pt-2 md:grid-cols-[11rem_minmax(0,1fr)]" aria-labelledby={`ev-${e.id}`}>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 md:flex-col md:gap-2">
        <time className="t-footnote tabular font-semibold text-label-2" dateTime={e.date}>
          {formatDate(e.date, 'short')}
        </time>
        {e.stat && (
          <p className="flex flex-col">
            <span className="tabular figure-hi text-[1.75rem] font-bold leading-tight tracking-[-0.02em]">{e.stat.value}</span>
            <span className="t-footnote text-label-2">{e.stat.label}</span>
          </p>
        )}
      </div>
      <div className="max-w-[40rem]">
        {(isNew || e.estimate || (reveal && e.redHerring)) && (
          <div className="mb-1.5 flex flex-wrap gap-2">
            {isNew && <span className="t-caption rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">New</span>}
            {e.estimate && <span className="t-caption rounded-full bg-warn-soft px-2 py-0.5 font-semibold text-warn">Estimate</span>}
            {reveal && e.redHerring && <span className="t-caption rounded-full bg-loses-soft px-2 py-0.5 font-semibold text-loses">Red herring</span>}
          </div>
        )}
        <h3 id={`ev-${e.id}`} className="text-[1.25rem] leading-snug font-semibold tracking-[-0.015em]">
          {e.headline}
        </h3>
        <p className="mt-2 text-[1.0625rem] leading-[1.6] text-label/85">{e.body}</p>
        {reveal && e.redHerring && e.whyItMisleads && <p className="t-subhead mt-2 text-loses">{e.whyItMisleads}</p>}
        <p className="t-footnote mt-3 flex gap-3 text-label-2">{sourceLinks}</p>
      </div>
    </article>
  );
}
