import { GlassCard } from '@/components/liquid-glass/glass-card';
import type { Metadata } from 'next';
import Link from 'next/link';
import { IconTile, Icon, type IconName } from '@/components/visual/Icon';
import { CONFIDENCE, EVIDENCE, SO_WHAT, THRESHOLDS, WEIGHTS } from '@/lib/scoring/weights';

export const metadata: Metadata = {
  title: 'Methodology',
  description: 'How Rewind cases are researched, how the no-lookahead rule is enforced, and exactly how every score is calculated.',
};

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-[88rem] px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-3xl">
        <p className="t-eyebrow text-accent">Methodology</p>
        <h1 className="t-title-1 mt-1">How Rewind works, and how it scores you</h1>
        <p className="t-callout mt-3 text-label-2">
          Every number on this page is read from the same constants the scoring code uses, so this page can&apos;t drift out of date. The scoring is plain rules: no AI, no grading by a person.
        </p>
      </header>

      {/* Three columns on wide screens: contents, the text at a readable width, and a summary. */}
      <div className="mt-10 grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,46rem)_19rem] xl:justify-between">
        <nav aria-label="On this page" className="rounded-2xl bg-surface p-5 shadow-sm lg:sticky lg:top-24 lg:self-start lg:bg-transparent lg:p-0 lg:shadow-none">
          <p className="t-footnote font-semibold text-label-2">On this page</p>
          <ol className="t-subhead mt-2 grid gap-1 sm:grid-cols-2 lg:mt-3 lg:grid-cols-1 lg:gap-0 lg:border-l lg:border-separator">
            {TOC.map(([id, label]) => (
              <li key={id}>
                <a className="block py-1 text-accent underline-offset-2 hover:underline lg:-ml-px lg:border-l lg:border-transparent lg:pl-3 lg:text-label-2 lg:no-underline lg:hover:border-accent lg:hover:text-label" href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="min-w-0 [&>section:first-child]:mt-0">
      <Section id="no-lookahead" title="The no-lookahead rule">
        <p>
          A case is only fair if you can&apos;t see the future. Every evidence card, stakeholder update and source has a date, and nothing may be dated after the checkpoint where it appears. If a source is published later than the checkpoint, even when it describes earlier events, it can&apos;t be used there.
        </p>
        <LookaheadDiagram />
        <p>
          This is enforced twice. First, in the data: a validation script checks every case file before every build and in continuous integration, and the build fails if anything leaks. Second, in the app: the player filters evidence by date at runtime, so even a mistake in a file can&apos;t show a future card. Automated tests deliberately inject a leak and check that it&apos;s caught.
        </p>
        <p>Dates given only as a month count as the last day of that month, the strict reading. Figures are shown as they were reported at the time, not as later restated.</p>
      </Section>

      <Section id="quality" title="Decision quality (0 to 100)">
        <p>Graded only on what you could know at the time. For each decision:</p>
        <WeightBar />
        <dl className="space-y-4">
          <Term t={`Evidence (${pct(WEIGHTS.evidence)})`}>
            Each decision has key evidence chosen by the case author. You pick {EVIDENCE.minPicks} to {EVIDENCE.maxPicks} cards. Precision (how many of your picks were key) counts {pct(EVIDENCE.precisionWeight)}; recall (how many key cards you found, out of at most {EVIDENCE.maxPicks}) counts {pct(EVIDENCE.recallWeight)}. Each red herring you pick costs {EVIDENCE.redHerringPenalty} points. The score never goes below 0.
          </Term>
          <Term t={`Incentives (${pct(WEIGHTS.incentives)})`}>
            For every option you tag each stakeholder as benefits, neutral or loses. The share of tags matching the answer key is your score. Where a stakeholder&apos;s position was genuinely arguable, the key accepts more than one answer, and the debrief explains why.
          </Term>
          <Term t={`Coherence (${pct(WEIGHTS.coherence)})`}>
            Does your choice follow from your evidence? Each option lists cards that support it and cards that cut against it. Coherence is (supporting picks minus contradicting picks) divided by the number of picks, floored at 0. Choosing an option your own evidence argues against scores 0 here.
          </Term>
        </dl>
        <p>The case score is the average across its decisions, plus any so-what bonus.</p>
      </Section>

      <Section id="outcome" title="Outcome match (0 to 100)">
        <p>
          Graded with hindsight. Each option gets an outcome score from the case author, based on what happened next and on the best evidence about what the alternatives would likely have led to. The option the company actually chose isn&apos;t automatically 100: if the real decision turned out badly, it scores low. Partial credit is normal. The rationale for every score is shown in the debrief.
        </p>
      </Section>

      <Section id="calibration" title="Calibration">
        <p>
          Before locking a decision you set your confidence from {pct(CONFIDENCE.min)} to {pct(CONFIDENCE.max)} in steps of {pct(CONFIDENCE.step)}. 50% means a coin flip. There&apos;s no 100%, because nobody making these calls had that.
        </p>
        <dl className="grid grid-cols-3 gap-3 text-center">
          {[
            ['0', 'perfect Brier score'],
            ['0.25', 'always saying 50% on a coin flip'],
            [`±${Math.round(THRESHOLDS.calibratedWithin * 100)}`, 'points counts as well calibrated'],
          ].map(([n, l]) => (
            <div key={l}><GlassCard className="px-3 py-5 h-full rounded-[22px]">
              <dd className="tabular figure-hi text-[2.5rem] leading-none font-bold tracking-[-0.03em]">{n}</dd>
              <dt className="t-footnote mt-2 text-label-2">{l}</dt>
            </GlassCard></div>
          ))}
        </dl>
        <p>
          Your <strong>Brier score</strong> is the average of (confidence minus result) squared, where result is the outcome score divided by 100. 0 is perfect. Always saying 50% on a coin flip gives 0.25. Across cases, My Record compares your average confidence with your average result: within {Math.round(THRESHOLDS.calibratedWithin * 100)} points counts as well calibrated, above is overconfident, below is underconfident.
        </p>
      </Section>

      <Section id="so-what" title="The so-what bonus">
        <p>
          Each decision asks for a one-line &quot;so what&quot; (up to {SO_WHAT.maxLength} characters), the kind of sentence a consultant ends a slide with. After the rewind you compare yours with a model answer and tick up to three boxes: it answers the objective, it&apos;s specific, someone could act on it tomorrow. Each tick adds {SO_WHAT.pointsPerTick} points, averaged over decisions, up to {SO_WHAT.maxBonus} points. It&apos;s self-assessed and deliberately small, so it can&apos;t carry a weak decision.
        </p>
      </Section>

      <Section id="bias" title="Outcome bias and the 2x2">
        <p>
          Outcome bias is judging a decision by how it turned out instead of by how good it was when it was made. Rewind keeps the two scores apart and places you in a 2x2: a decision quality of {THRESHOLDS.goodDecision}+ counts as a good decision, and an outcome match of {THRESHOLDS.goodOutcome}+ as a good outcome.
        </p>
        <BiasGrid />
      </Section>

      <Section id="research" title="How cases are researched">
        <ul className="grid gap-3 sm:grid-cols-2">
          {RESEARCH.map(([icon, t, d]) => (
            <li key={t}><GlassCard className="flex gap-4 p-4 h-full rounded-[22px]">
              <IconTile name={icon} />
              <div>
                <p className="t-headline text-label">{t}</p>
                <p className="t-subhead mt-1">{d}</p>
              </div>
            </GlassCard></li>
          ))}
        </ul>
        <p>
          Cases follow a typed schema and a written authoring guide. The case selection favours a mix of industries, decades and regions, and real decision points where a reasonable person could have gone either way.
        </p>
      </Section>

      <Section id="limits" title="Limitations">
        <ul className="list-disc space-y-2 pl-5">
          <li>Answer keys and outcome scores are one author&apos;s judgment, made carefully and explained, but still judgment. Reasonable people will disagree with some of them.</li>
          <li>Counterfactuals are uncertain. Nobody knows for sure what an option the company didn&apos;t take would have led to.</li>
          <li>Public sources miss private information the real decision-makers had.</li>
          <li>With only a few cases, calibration numbers are noisy. Treat them as a nudge, not a measurement.</li>
          <li>Scores are stored only in your browser. Clearing site data erases them.</li>
        </ul>
        <p>
          Found an error in a case? See the <Link href="/about" className="text-accent underline-offset-2 hover:underline">About page</Link> for how to report it.
        </p>
      </Section>
        </article>

        <AtAGlance />
      </div>
    </div>
  );
}

const TOC = [
  ['no-lookahead', 'The no-lookahead rule'],
  ['quality', 'Decision quality'],
  ['outcome', 'Outcome match'],
  ['calibration', 'Calibration'],
  ['so-what', 'The so-what bonus'],
  ['bias', 'Outcome bias and the 2x2'],
  ['research', 'How cases are researched'],
  ['limits', 'Limitations'],
] as const;

/** A sticky summary of the scoring numbers, shown beside the text on wide screens. */
function AtAGlance() {
  const parts = [
    ['Evidence', WEIGHTS.evidence],
    ['Incentives', WEIGHTS.incentives],
    ['Coherence', WEIGHTS.coherence],
  ] as const;
  return (
    <aside aria-label="Scoring at a glance" className="hidden xl:block">
      <div className="sticky top-24"><GlassCard className="p-5 h-full rounded-[22px]">
        <p className="t-eyebrow text-hi-text">At a glance</p>
        <p className="t-headline mt-3">Decision quality</p>
        <ul className="mt-3 space-y-3">
          {parts.map(([label, w]) => (
            <li key={label}>
              <div className="t-footnote flex justify-between text-label-2">
                <span>{label}</span>
                <span className="tabular font-semibold text-label">{pct(w)}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--grad-a),var(--grad-c))]" style={{ width: pct(w) }} />
              </div>
            </li>
          ))}
        </ul>
        <dl className="t-footnote mt-5 space-y-2 border-t border-separator pt-4">
          <div className="flex justify-between gap-3"><dt className="text-label-2">Good decision</dt><dd className="tabular font-semibold">{THRESHOLDS.goodDecision}+</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-label-2">Good outcome</dt><dd className="tabular font-semibold">{THRESHOLDS.goodOutcome}+</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-label-2">Confidence range</dt><dd className="tabular font-semibold">{pct(CONFIDENCE.min)} to {pct(CONFIDENCE.max)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-label-2">Evidence picks</dt><dd className="tabular font-semibold">{EVIDENCE.minPicks} to {EVIDENCE.maxPicks}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-label-2">Red herring</dt><dd className="tabular font-semibold">−{EVIDENCE.redHerringPenalty} pts</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-label-2">So-what bonus</dt><dd className="tabular font-semibold">up to +{SO_WHAT.maxBonus}</dd></div>
        </dl>
      </GlassCard></div>
    </aside>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-14 scroll-mt-24">
      <h2 id={`${id}-h`} className="t-title-2">{title}</h2>
      <div className="t-callout mt-4 space-y-4 text-label-2 [&_strong]:text-label">{children}</div>
    </section>
  );
}


function Term({ t, children }: { t: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="t-headline text-label">{t}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

const RESEARCH: [IconName, string, string][] = [
  ['doc', 'Primary sources first', 'Annual and quarterly reports, SEC filings, court documents, official statements. Press fills gaps and is labelled.'],
  ['clock', 'Dated and cited', 'Every fact has a date and a link. Every card shows its source.'],
  ['quote', 'Original wording', 'Facts are summarized in plain English. Direct quotes are rare and short.'],
  ['gauge', 'Estimates marked', 'An Estimate badge appears whether the company or the author made the estimate.'],
  ['alert', 'Real red herrings', 'True, dated facts that looked important but were not decisive. Each is explained in the debrief.'],
  ['people', 'Fair to real people', 'Decisions and incentives are described factually, with no speculation about motives.'],
];

/** Cards before the checkpoint are visible; a card dated after it is held back. */
function LookaheadDiagram() {
  const card = (label: string, date: string, hidden = false) => (
    <div className={`rounded-xl p-3 ${hidden ? 'border-2 border-dashed border-separator opacity-70' : 'bg-surface shadow-sm'}`}>
      <p className="t-caption tabular text-label-3">{date}</p>
      <p className="t-footnote mt-0.5 font-semibold text-label">{label}</p>
    </div>
  );
  return (
    <figure aria-label="Diagram: evidence dated before the checkpoint is shown, evidence dated after it is hidden"><GlassCard className="overflow-hidden p-5 h-full rounded-[22px]">
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-4">
        <div className="grid gap-2">
          <p className="t-caption font-semibold text-benefits">Shown</p>
          {card('Quarterly results', 'Mar 10')}
          {card('Rival cuts prices', 'Mar 22')}
        </div>
        <div className="flex flex-col items-center">
          <span className="t-caption rounded-full bg-accent px-2 py-0.5 font-semibold text-on-accent">Checkpoint</span>
          <span className="mt-2 w-0.5 flex-1 rounded-full bg-accent" />
          <span className="t-caption tabular mt-2 text-label-2">Apr 1</span>
        </div>
        <div className="grid gap-2">
          <p className="t-caption flex items-center gap-1 font-semibold text-loses"><Icon name="lock" className="h-3.5 w-3.5" /> Hidden</p>
          {card('Article about March', 'Apr 15', true)}
          {card('What happened next', 'Later', true)}
        </div>
      </div>
      <figcaption className="t-footnote mt-4 text-label-2">An example. Anything published after the checkpoint stays hidden, even if it describes earlier events.</figcaption>
    </GlassCard></figure>
  );
}

/** The three parts of decision quality as one stacked bar. Fixed blues in both themes keep white text above 4.5:1. */
function WeightBar() {
  const parts = [
    ['Evidence', WEIGHTS.evidence, '#1d6fd6'],
    ['Incentives', WEIGHTS.incentives, '#1553b0'],
    ['Coherence', WEIGHTS.coherence, '#0b3b8c'],
  ] as const;
  return (
    <figure aria-label={`Decision quality is ${parts.map(([l, w]) => `${pct(w)} ${l.toLowerCase()}`).join(', ')}`}>
      <div className="flex h-14 gap-0.5 overflow-hidden rounded-2xl" aria-hidden="true">
        {parts.map(([l, w, col]) => (
          <div key={l} className="flex items-center justify-between px-4 text-white" style={{ width: pct(w), background: col }}>
            <span className="t-subhead font-semibold">{l}</span>
            <span className="tabular t-headline">{pct(w)}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

/** Outcome bias 2x2: decision quality across, outcome down. */
function BiasGrid() {
  const cells = [
    ['Dumb luck', 'Bad decision, good outcome. The dangerous one: it feels like skill.', 'text-warn'],
    ['Deserved success', 'Good decision, good outcome.', 'text-benefits'],
    ['Poetic justice', 'Bad decision, bad outcome.', 'text-loses'],
    ['Bad luck', 'Good decision, bad outcome. Not a mistake to fix.', 'text-accent'],
  ] as const;
  return (
    <figure className="grid grid-cols-[auto_1fr] gap-3">
      <div className="t-caption flex items-center font-semibold tracking-wide text-label-3 uppercase [writing-mode:vertical-rl] rotate-180">Outcome →</div>
      <div>
        <ul className="grid grid-cols-2 gap-3">
          {cells.map(([t, d, tone]) => (
            <li key={t}><GlassCard className="p-4 h-full rounded-[22px]">
              <p className={`t-headline ${tone}`}>{t}</p>
              <p className="t-footnote mt-1 text-label-2">{d}</p>
            </GlassCard></li>
          ))}
        </ul>
        <p className="t-caption mt-2 text-center font-semibold tracking-wide text-label-3 uppercase">Decision quality →</p>
      </div>
    </figure>
  );
}
