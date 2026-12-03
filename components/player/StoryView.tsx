import type { Source } from '@/lib/schema/case';
import type { StakeholderView, VisibleEvidence } from '@/lib/player/visibility';

/**
 * The facts told as a story: one paragraph per year, each fact a sentence that opens with its month
 * ("In March, ..."), with a small reference number. Sources are listed once, numbered, at the end.
 * Facts that are new at this checkpoint read brighter; older ones step back a little.
 */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Sentences that already start with a time phrase keep their own opening.
const TIME_START = /^(Since|By|After|Before|In|On|During|Over|Between|From|Earlier|Later|Until|Within|Months|Weeks|Years|Four|Three|Two)\b/;
// Common words that are safe to lower-case after "In March, ". Names and places stay capitalised.
const LOWER_OK = new Set([
  'The', 'A', 'An', 'Its', 'It', 'Their', 'This', 'That', 'These', 'Those', 'Revenue', 'Sales', 'Shares', 'Profit', 'Profits',
  'Net', 'Operating', 'Prosecutors', 'Analysts', 'Investors', 'Some', 'Most', 'Many', 'More', 'Several', 'Each', 'Every',
  'Domestic', 'Customers', 'Subscribers', 'Stores', 'Rival', 'Rivals', 'Management', 'Under', 'Only', 'Even', 'Total',
]);

function sentence(e: VisibleEvidence): { lead: string; text: string } {
  const [, m] = e.date.split('-').map(Number);
  const body = e.body.trim();
  if (TIME_START.test(body)) return { lead: '', text: body };
  const first = body.split(/\s+/)[0].replace(/[^A-Za-z']/g, '');
  const text = LOWER_OK.has(first) ? body.charAt(0).toLowerCase() + body.slice(1) : body;
  return { lead: `In ${MONTHS[m - 1]}, `, text };
}

export function StoryView({
  evidence,
  people,
  sources,
  current,
}: {
  evidence: VisibleEvidence[];
  people: StakeholderView[];
  sources: Map<string, Source>;
  current: number;
}) {
  // Number each source the first time the story uses it.
  const refs: string[] = [];
  const refNo = (id: string) => {
    if (!refs.includes(id)) refs.push(id);
    return refs.indexOf(id) + 1;
  };

  const sorted = [...evidence].sort((a, b) => a.date.localeCompare(b.date));
  const years = new Map<string, VisibleEvidence[]>();
  for (const e of sorted) {
    const y = e.date.slice(0, 4);
    years.set(y, [...(years.get(y) ?? []), e]);
  }

  // Pre-assign numbers in reading order, then the people paragraph.
  const yearBlocks = [...years.entries()].map(([year, items]) => ({
    year,
    // Name the month only when it changes, the way you'd tell it out loud.
    items: items.map((e, i) => {
      const st = sentence(e);
      const sameMonth = i > 0 && items[i - 1].date.slice(0, 7) === e.date.slice(0, 7);
      if (sameMonth && st.lead) st.text = st.text.charAt(0).toUpperCase() + st.text.slice(1);
      return { e, lead: sameMonth ? '' : st.lead, text: st.text, nums: e.sources.map(refNo) };
    }),
  }));
  const cast = people.map((p) => ({ p, nums: p.sources.map(refNo) }));

  return (
    <article className="story mx-auto max-w-[46rem]">
      {yearBlocks.map(({ year, items }) => (
        <section key={year} aria-labelledby={`y-${year}`} className="mt-10 first:mt-0">
          <h3 id={`y-${year}`} className="story-year">
            {year}
          </h3>
          <p className="story-text">
            {items.map(({ e, lead, text, nums }) => (
              <span key={e.id} className={e.checkpointIndex === current ? 'story-new' : 'story-old'}>
                {lead}
                {text}
                <sup className="story-ref">
                  {nums.map((n, i) => (
                    <a key={n} href={`#ref-${n}`}>
                      {i > 0 ? ',' : ''}
                      {n}
                    </a>
                  ))}
                </sup>{' '}
              </span>
            ))}
          </p>
        </section>
      ))}

      {cast.length > 0 && (
        <section aria-labelledby="h-stakeholders" className="mt-12">
          <h3 id="h-stakeholders" className="story-year">
            Who&apos;s involved
          </h3>
          <p className="story-text">
            {cast.map(({ p, nums }) => (
              <span key={p.id} className="story-new">
                <strong className="font-semibold">{p.name}</strong> ({p.role.charAt(0).toLowerCase() + p.role.slice(1)}): {p.wants}
                {p.latestChange ? ` Lately: ${p.latestChange.change.charAt(0).toLowerCase() + p.latestChange.change.slice(1)}` : ''}
                <sup className="story-ref">
                  {nums.map((n, i) => (
                    <a key={n} href={`#ref-${n}`}>
                      {i > 0 ? ',' : ''}
                      {n}
                    </a>
                  ))}
                </sup>{' '}
              </span>
            ))}
          </p>
        </section>
      )}

      <section aria-labelledby="refs-h" className="mt-14 border-t border-separator pt-6">
        <h3 id="refs-h" className="t-footnote font-semibold tracking-wide text-label-2 uppercase">
          References
        </h3>
        <ol className="t-footnote mt-3 space-y-1.5 text-label-2">
          {refs.map((id, i) => {
            const s = sources.get(id);
            if (!s) return null;
            return (
              <li key={id} id={`ref-${i + 1}`} className="flex gap-2 scroll-mt-40">
                <span className="tabular w-6 shrink-0 text-right">{i + 1}.</span>
                <span>
                  {s.publisher}, {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-2 hover:underline">
                      {s.title} ↗<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    s.title
                  )}
                  , {s.date}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </article>
  );
}
