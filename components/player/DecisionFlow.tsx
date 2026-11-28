'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Case, Decision, Tag } from '@/lib/schema/case';
import type { VisibleEvidence } from '@/lib/player/visibility';
import { formatDate } from '@/lib/player/visibility';
import type { DecisionDraft } from '@/lib/storage/store';
import type { DecisionAnswer } from '@/lib/scoring/types';
import { CONFIDENCE, EVIDENCE, SO_WHAT } from '@/lib/scoring/weights';

/**
 * The decision, in four short steps. The order follows how people actually think:
 * pick a side first, then test it against the people affected and the evidence,
 * then commit. Steps slide in the direction you're moving; the stepper's highlight
 * glides to the active step so the change is impossible to miss.
 */
const STEPS = [
  { short: 'Choose', title: 'Make the call', hint: 'Which move would you make? One of these is what really happened. You find out which at the rewind.' },
  { short: 'Who wins', title: 'Who wins, who loses?', hint: 'For each person, tap how each option would land for them, as they saw it at the time.' },
  { short: 'Evidence', title: 'Show your evidence', hint: `Pick the ${EVIDENCE.minPicks} or ${EVIDENCE.maxPicks} cards that drove your call. Some cards are noise.` },
  { short: 'Commit', title: 'Commit', hint: 'How sure are you, and what is the one line you would tell the CEO?' },
] as const;

const TAGS: { value: Tag; label: string; symbol: string; tone: string }[] = [
  { value: 'benefits', label: 'Wins', symbol: '+', tone: 'text-benefits' },
  { value: 'neutral', label: 'Neutral', symbol: '0', tone: 'text-label' },
  { value: 'loses', label: 'Loses', symbol: '−', tone: 'text-loses' },
];

const SPRING = { type: 'spring' as const, bounce: 0, duration: 0.4 };

export function emptyDraft(d: Decision): DecisionDraft {
  return { decisionId: d.id, step: 0, tags: {}, evidenceIds: [], confidence: 0.7, soWhat: '' };
}

function confidenceWord(c: number) {
  if (c < 0.6) return 'Close to a coin flip';
  if (c < 0.75) return 'Leaning this way';
  if (c < 0.9) return 'Confident';
  return 'Would be shocked to be wrong';
}

export function DecisionFlow({
  c,
  decision,
  evidence,
  draft,
  onDraft,
  onLock,
}: {
  c: Case;
  decision: Decision;
  evidence: VisibleEvidence[];
  draft: DecisionDraft;
  onDraft: (d: DecisionDraft) => void;
  onLock: (a: DecisionAnswer) => void;
}) {
  const reduce = useReducedMotion();
  const [confirming, setConfirming] = useState(false);
  const [direction, setDirection] = useState(1);
  const headingId = useId();
  const people = decision.incentives.map((inc) => c.stakeholders.find((s) => s.id === inc.stakeholderId)!);
  const set = (patch: Partial<DecisionDraft>) => onDraft({ ...draft, ...patch });
  const step = Math.min(Math.max(draft.step, 0), 3);

  const personDone = (id: string) => decision.options.every((o) => draft.tags[id]?.[o.id]);
  const tagsLeft = people.reduce((n, p) => n + decision.options.filter((o) => !draft.tags[p.id]?.[o.id]).length, 0);
  const evidenceOk = draft.evidenceIds.length >= EVIDENCE.minPicks && draft.evidenceIds.length <= EVIDENCE.maxPicks;
  const soWhatOk = draft.soWhat.trim().length >= 10;
  const done = [!!draft.optionId, tagsLeft === 0, evidenceOk, soWhatOk];
  const reachable = (i: number) => done.slice(0, i).every(Boolean);
  const canLock = done.every(Boolean);

  const blocker = [
    'Pick an option to continue',
    `Tag ${tagsLeft} more`,
    draft.evidenceIds.length < EVIDENCE.minPicks ? `Pick ${EVIDENCE.minPicks - draft.evidenceIds.length} more ${EVIDENCE.minPicks - draft.evidenceIds.length === 1 ? 'card' : 'cards'}` : '',
    'Write your so-what (10+ characters)',
  ][step];

  const goto = (next: number) => {
    if (next === step) return;
    setConfirming(false);
    setDirection(next > step ? 1 : -1);
    set({ step: next });
    requestAnimationFrame(() => document.getElementById(headingId)?.focus({ preventScroll: true }));
  };

  const lock = () =>
    onLock({
      decisionId: decision.id,
      optionId: draft.optionId!,
      evidenceIds: draft.evidenceIds,
      tags: draft.tags,
      confidence: draft.confidence,
      soWhat: draft.soWhat.trim(),
      lockedAt: new Date().toISOString(),
    });

  const slide = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, x: 28 * direction },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -28 * direction },
      };

  return (
    <section aria-labelledby={headingId} className="@container card overflow-hidden">
      <header className="relative border-b border-separator px-4 pt-5 pb-4 sm:px-6">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,var(--glow-a),var(--glow-b)_60%,transparent)]" aria-hidden="true" />
        <div className="relative">
          <p className="t-eyebrow text-accent">Decision point</p>
          <p className="t-title-3 mt-1">{decision.question}</p>

          <ol className="mt-4 flex gap-1 rounded-2xl bg-surface-2/80 p-1" aria-label="Decision steps">
            {STEPS.map((s, i) => {
              const active = i === step;
              const ok = done[i] && !active;
              return (
                <motion.li key={s.short} layout transition={SPRING} className={`relative min-w-0 ${active ? 'flex-[2.6]' : 'flex-1'} @[30rem]:flex-1`}>
                  {active && (
                    <motion.span layoutId={`${headingId}-pill`} transition={SPRING} className="absolute inset-0 rounded-xl bg-surface shadow-sm" aria-hidden="true" />
                  )}
                  <button
                    type="button"
                    onClick={() => goto(i)}
                    disabled={!reachable(i)}
                    aria-current={active ? 'step' : undefined}
                    className="pressable relative flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl px-1 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span
                      aria-hidden="true"
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[0.6875rem] font-bold transition-colors ${
                        active ? 'btn-primary' : ok ? 'bg-benefits text-bg' : 'bg-separator text-label-2'
                      }`}
                    >
                      {ok ? '✓' : i + 1}
                    </span>
                    <span className={`t-caption truncate ${active ? 'font-semibold text-label' : 'hidden text-label-2 @[30rem]:inline'}`}>{s.short}</span>
                    <span className="sr-only">{ok ? ', done' : ''}</span>
                  </button>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </header>

      <div className="relative overflow-hidden px-4 py-5 sm:px-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} {...slide} transition={reduce ? { duration: 0.15 } : SPRING}>
            <h2 id={headingId} tabIndex={-1} className="t-title-2 outline-none">
              {STEPS[step].title}
            </h2>
            <p className="t-subhead mt-1 text-label-2">{STEPS[step].hint}</p>

            {step === 0 && <ChooseStep decision={decision} value={draft.optionId} onPick={(id) => set({ optionId: id })} />}
            {step === 1 && (
              <PeopleStep
                decision={decision}
                people={people}
                tags={draft.tags}
                pick={draft.optionId}
                personDone={personDone}
                onTag={(pid, oid, t) => set({ tags: { ...draft.tags, [pid]: { ...draft.tags[pid], [oid]: t } } })}
              />
            )}
            {step === 2 && (
              <EvidenceStep
                evidence={evidence}
                picked={draft.evidenceIds}
                onToggle={(id) =>
                  set({ evidenceIds: draft.evidenceIds.includes(id) ? draft.evidenceIds.filter((x) => x !== id) : [...draft.evidenceIds, id] })
                }
              />
            )}
            {step === 3 && (
              <CommitStep
                decision={decision}
                draft={draft}
                onConfidence={(v) => set({ confidence: v })}
                onSoWhat={(v) => set({ soWhat: v })}
                onEdit={goto}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-separator px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => goto(Math.max(0, step - 1))}
          disabled={step === 0}
          className="pressable t-subhead min-h-11 rounded-full px-3 font-semibold text-accent disabled:invisible"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3">
          <AnimatePresence initial={false}>
            {!done[step] && blocker && (
              <motion.p
                key={blocker}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="t-footnote hidden text-label-2 sm:block"
                aria-live="polite"
              >
                {blocker}
              </motion.p>
            )}
          </AnimatePresence>
          {step < 3 ? (
            <button
              type="button"
              onClick={() => goto(step + 1)}
              disabled={!done[step]}
              className="btn-primary pressable t-subhead min-h-11 rounded-full px-5 font-semibold"
            >
              Next: {STEPS[step + 1].short} →
            </button>
          ) : confirming ? (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setConfirming(false)} className="pressable t-subhead min-h-11 rounded-full px-4 font-semibold text-label-2">
                Cancel
              </button>
              <motion.button
                type="button"
                onClick={lock}
                autoFocus
                initial={reduce ? false : { scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={SPRING}
                className="btn-primary pressable t-subhead min-h-11 rounded-full px-5 font-semibold"
              >
                Yes, lock it in
              </motion.button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} disabled={!canLock} className="btn-primary pressable t-subhead min-h-11 rounded-full px-5 font-semibold">
              Lock decision
            </button>
          )}
        </div>
      </footer>
      {!done[step] && blocker && <p className="t-footnote -mt-2 px-4 pb-3 text-right text-label-2 sm:hidden">{blocker}</p>}
    </section>
  );
}

/* ---------- Step 1: choose ---------- */

function ChooseStep({ decision, value, onPick }: { decision: Decision; value?: string; onPick: (id: string) => void }) {
  return (
    <div className="mt-4 grid gap-2.5" role="radiogroup" aria-label="Options">
      {decision.options.map((o, i) => {
        const selected = value === o.id;
        return (
          <motion.button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onPick(o.id)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING, delay: i * 0.04 }}
            className={`pressable relative rounded-2xl border p-4 text-left transition-colors ${
              selected ? 'border-accent bg-accent-soft' : 'border-separator bg-surface hover:border-label-3'
            }`}
          >
            <span className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${selected ? 'border-transparent btn-primary' : 'border-label-3'}`}
              >
                <AnimatePresence>
                  {selected && (
                    <motion.svg key="tick" width="12" height="12" viewBox="0 0 12 12" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING}>
                      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </motion.svg>
                  )}
                </AnimatePresence>
              </span>
              <span>
                <span className="t-headline block">{o.label}</span>
                <span className="t-subhead mt-0.5 block text-label-2">{o.detail}</span>
              </span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* ---------- Step 2: one person at a time ---------- */

function PeopleStep({
  decision,
  people,
  tags,
  pick,
  personDone,
  onTag,
}: {
  decision: Decision;
  people: Case['stakeholders'];
  tags: DecisionDraft['tags'];
  pick?: string;
  personDone: (id: string) => boolean;
  onTag: (pid: string, oid: string, t: Tag) => void;
}) {
  const reduce = useReducedMotion();
  const firstOpen = Math.max(0, people.findIndex((p) => !personDone(p.id)));
  const [index, setIndex] = useState(firstOpen);
  const [dir, setDir] = useState(1);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const go = (i: number) => {
    window.clearTimeout(timer.current);
    setDir(i > index ? 1 : -1);
    setIndex(i);
  };
  const p = people[index];
  const doneCount = people.filter((x) => personDone(x.id)).length;

  const tag = (oid: string, t: Tag) => {
    const wasDone = personDone(p.id);
    onTag(p.id, oid, t);
    const nowDone = decision.options.every((o) => (o.id === oid ? t : tags[p.id]?.[o.id]));
    // Finishing a person moves you on to the next unfinished one, after a beat so you see your last tap land.
    if (!wasDone && nowDone) {
      const next = people.findIndex((x, i) => i > index && !personDone(x.id));
      const wrap = next === -1 ? people.findIndex((x, i) => i !== index && !personDone(x.id)) : next;
      if (wrap !== -1) {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => go(wrap), 450);
      }
    }
  };

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="People">
          {people.map((x, i) => {
            const d = personDone(x.id);
            return (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`${x.name}${d ? ', done' : ''}`}
                onClick={() => go(i)}
                className="grid h-8 w-8 place-items-center rounded-full"
              >
                <motion.span
                  layout
                  transition={SPRING}
                  className={`block h-2.5 rounded-full ${i === index ? 'w-6 bg-accent' : d ? 'w-2.5 bg-benefits' : 'w-2.5 bg-separator'}`}
                />
              </button>
            );
          })}
        </div>
        <p className="t-footnote tabular text-label-2" aria-live="polite">
          {doneCount} of {people.length} people done
        </p>
      </div>

      <div className="relative mt-3 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={p.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -40 * dir }}
            transition={reduce ? { duration: 0.15 } : SPRING}
            className="rounded-2xl border border-separator bg-surface p-4"
          >
            <div className="flex items-start gap-3">
              <span aria-hidden="true" className="btn-primary grid h-10 w-10 shrink-0 place-items-center rounded-full text-[0.9375rem] font-bold">
                {p.name.replace(/^The /, '').charAt(0)}
              </span>
              <div className="min-w-0">
                <p className="t-headline">{p.name}</p>
                <p className="t-footnote text-label-2">{p.role}</p>
                <p className="t-footnote mt-1.5 text-label-2">
                  <span className="font-semibold text-label">Wants: </span>
                  {p.wants}
                </p>
              </div>
            </div>

            <ul className="mt-4 space-y-2.5">
              {decision.options.map((o) => {
                const value = tags[p.id]?.[o.id];
                return (
                  <li key={o.id} className="flex flex-col gap-1.5 @[36rem]:flex-row @[36rem]:items-center @[36rem]:justify-between">
                    <span className="t-subhead">
                      If <strong className="font-semibold">{o.label.charAt(0).toLowerCase() + o.label.slice(1)}</strong>
                      {pick === o.id && <span className="t-caption ml-2 rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">your pick</span>}
                    </span>
                    <div className="relative grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1 @[36rem]:w-[288px]" role="radiogroup" aria-label={`${p.name}, if "${o.label}"`}>
                      {TAGS.map((t) => {
                        const selected = value === t.value;
                        return (
                          <button
                            key={t.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => tag(o.id, t.value)}
                            className={`pressable t-footnote relative min-h-10 rounded-lg px-2 font-semibold ${selected ? t.tone : 'text-label-2 hover:text-label'}`}
                          >
                            {selected && (
                              <motion.span layoutId={`${p.id}-${o.id}`} transition={SPRING} className="absolute inset-0 rounded-lg bg-surface shadow-sm" aria-hidden="true" />
                            )}
                            <span className="relative">
                              <span aria-hidden="true" className="mr-1">{t.symbol}</span>
                              {t.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-3 flex justify-between">
        <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="pressable t-footnote min-h-10 rounded-full px-3 font-semibold text-accent disabled:invisible">
          ‹ {people[index - 1]?.name}
        </button>
        <button type="button" onClick={() => go(index + 1)} disabled={index === people.length - 1} className="pressable t-footnote min-h-10 rounded-full px-3 font-semibold text-accent disabled:invisible">
          {people[index + 1]?.name} ›
        </button>
      </div>
    </div>
  );
}

/* ---------- Step 3: evidence ---------- */

function EvidenceStep({ evidence, picked, onToggle }: { evidence: VisibleEvidence[]; picked: string[]; onToggle: (id: string) => void }) {
  return (
    <div className="mt-4">
      <div className="flex items-center gap-2" aria-live="polite">
        {Array.from({ length: EVIDENCE.maxPicks }, (_, i) => (
          <motion.span
            key={i}
            animate={{ scale: i < picked.length ? 1 : 0.8 }}
            transition={{ type: 'spring', bounce: 0.4, duration: 0.35 }}
            className={`h-2.5 w-8 rounded-full transition-colors ${i < picked.length ? 'btn-primary' : 'bg-separator'}`}
            aria-hidden="true"
          />
        ))}
        <span className="t-footnote tabular ml-1 text-label-2">
          {picked.length} of {EVIDENCE.maxPicks} picked
        </span>
      </div>
      <ul className="mt-3 grid gap-2 @[36rem]:grid-cols-2">
        {evidence.map((e) => {
          const checked = picked.includes(e.id);
          const full = !checked && picked.length >= EVIDENCE.maxPicks;
          return (
            <li key={e.id}>
              <button
                type="button"
                aria-pressed={checked}
                disabled={full}
                onClick={() => onToggle(e.id)}
                className={`pressable flex h-full w-full items-start gap-3 rounded-2xl border p-3 text-left transition-colors ${
                  checked ? 'border-accent bg-accent-soft' : 'border-separator bg-surface hover:border-label-3'
                } disabled:cursor-not-allowed disabled:opacity-45`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-colors ${checked ? 'btn-primary border-transparent' : 'border-label-3'}`}
                >
                  {checked && (
                    <motion.svg width="11" height="11" viewBox="0 0 12 12" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={SPRING}>
                      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </motion.svg>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="t-subhead block font-semibold">{e.headline}</span>
                  <span className="t-caption tabular text-label-2">{formatDate(e.date, 'short')}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- Step 4: commit ---------- */

function CommitStep({
  decision,
  draft,
  onConfidence,
  onSoWhat,
  onEdit,
}: {
  decision: Decision;
  draft: DecisionDraft;
  onConfidence: (v: number) => void;
  onSoWhat: (v: string) => void;
  onEdit: (step: number) => void;
}) {
  const option = decision.options.find((o) => o.id === draft.optionId);
  const pct = Math.round(draft.confidence * 100);
  const fill = ((draft.confidence - CONFIDENCE.min) / (CONFIDENCE.max - CONFIDENCE.min)) * 100;
  return (
    <div className="mt-4 space-y-6">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-surface-2 p-3">
        <span className="t-footnote text-label-2">Your call:</span>
        <span className="t-subhead font-semibold">{option?.label}</span>
        <span className="t-footnote text-label-2">· {draft.evidenceIds.length} evidence cards</span>
        <button type="button" onClick={() => onEdit(0)} className="t-footnote ml-auto font-semibold text-accent underline-offset-2 hover:underline">
          Change
        </button>
      </div>

      <div>
        <label htmlFor="confidence" className="t-subhead block font-semibold">
          How confident are you?
        </label>
        <div className="mt-2 flex items-center gap-4">
          <input
            id="confidence"
            type="range"
            className="confidence"
            min={CONFIDENCE.min * 100}
            max={CONFIDENCE.max * 100}
            step={CONFIDENCE.step * 100}
            value={pct}
            onChange={(e) => onConfidence(Number(e.target.value) / 100)}
            aria-valuetext={`${pct} percent, ${confidenceWord(draft.confidence)}`}
            style={{ ['--fill' as string]: `${fill}%` }}
          />
          <output htmlFor="confidence" className="tabular text-gradient w-16 text-right text-[1.75rem] leading-none font-bold">
            {pct}%
          </output>
        </div>
        <p className="t-footnote mt-1 text-label-2">{confidenceWord(draft.confidence)}</p>
      </div>

      <div>
        <label htmlFor="sowhat" className="t-subhead block font-semibold">
          Your &ldquo;so what&rdquo;: one line a CEO could act on
        </label>
        <textarea
          id="sowhat"
          rows={3}
          maxLength={SO_WHAT.maxLength}
          value={draft.soWhat}
          onChange={(e) => onSoWhat(e.target.value)}
          placeholder="e.g. Because X, do Y now, before Z happens."
          aria-describedby="sowhat-count"
          className="t-callout mt-2 w-full resize-none rounded-2xl border border-separator bg-surface p-3 transition-shadow placeholder:text-label-3 focus:border-accent focus:shadow-[0_0_0_4px_var(--accent-soft)] focus:outline-none"
        />
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <motion.div className="h-full btn-primary" animate={{ width: `${(draft.soWhat.length / SO_WHAT.maxLength) * 100}%` }} transition={SPRING} />
        </div>
        <p id="sowhat-count" className="t-footnote tabular mt-1 text-right text-label-2">
          {draft.soWhat.length}/{SO_WHAT.maxLength}
        </p>
      </div>

      <p className="t-footnote rounded-2xl bg-warn-soft p-3">
        <strong>Locking is final.</strong> You can still look back at earlier checkpoints, but you can&apos;t change this decision.
      </p>
    </div>
  );
}
