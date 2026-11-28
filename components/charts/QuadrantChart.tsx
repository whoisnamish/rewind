import type { Quadrant } from '@/lib/scoring/types';
import { quadrant as toQuadrant } from '@/lib/scoring/score';

export const QUADRANT_COPY: Record<Quadrant, { title: string; headline: string; body: string }> = {
  'deserved-success': {
    title: 'Deserved success',
    headline: 'Sound reasoning, and it paid off.',
    body: 'Your process was strong and history agreed with you. Notice which parts of your reasoning did the work, so you can repeat them.',
  },
  'bad-luck': {
    title: 'Bad luck',
    headline: 'Good decision. History disagreed.',
    body: 'Your reasoning held up on what was known at the time. The outcome went the other way. That is not a mistake to fix; it is the cost of an uncertain world.',
  },
  'dumb-luck': {
    title: 'Dumb luck',
    headline: 'It worked out. Your reasoning didn’t earn it.',
    body: 'Your calls lined up with hindsight, but the evidence and incentives you used didn’t support them. In an interview, the reasoning is what gets graded.',
  },
  'poetic-justice': {
    title: 'Poetic justice',
    headline: 'Shaky reasoning, and it showed.',
    body: 'Both the process and the outcome came out weak. Start with the evidence you missed and the incentives you misread below.',
  },
};

/** The outcome-bias 2x2 with the player's result placed in it. Colour is never the only signal: the active cell is labelled. */
export function QuadrantChart({ quality, outcome }: { quality: number; outcome: number }) {
  const active = toQuadrant(quality, outcome);
  const cells: { q: Quadrant; row: string }[] = [
    { q: 'dumb-luck', row: 'Bad decision · good outcome' },
    { q: 'deserved-success', row: 'Good decision · good outcome' },
    { q: 'poetic-justice', row: 'Bad decision · bad outcome' },
    { q: 'bad-luck', row: 'Good decision · bad outcome' },
  ];
  return (
    <figure>
      <div className="grid grid-cols-[auto_1fr_1fr] grid-rows-[1fr_1fr_auto] gap-1.5">
        <span className="t-caption row-span-2 flex items-center text-label-2 [writing-mode:vertical-rl] rotate-180">Outcome →</span>
        {cells.map((cell) => {
          const on = cell.q === active;
          return (
            <div key={cell.q} className={`flex aspect-square flex-col justify-between rounded-2xl p-3 ${on ? 'bg-accent text-on-accent shadow-md' : 'bg-surface-2 text-label-2'}`}>
              <span className="t-footnote font-semibold">{QUADRANT_COPY[cell.q].title}</span>
              <span className="t-caption">{cell.row}</span>
              {on && <span className="t-caption font-semibold">● You, this case</span>}
            </div>
          );
        })}
        <span />
        <span className="t-caption col-span-2 text-center text-label-2">Decision quality →</span>
      </div>
      <figcaption className="sr-only">
        Your result for this case is in the {QUADRANT_COPY[active].title} quadrant: decision quality {quality}, outcome match {outcome}.
      </figcaption>
    </figure>
  );
}
