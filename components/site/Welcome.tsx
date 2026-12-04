'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

/**
 * First-visit welcome. Three short cards in plain language: what Rewind is, what the goal is,
 * and how to play. Shown once per browser, after the home intro finishes. Esc or "Skip" closes it.
 */

const KEY = 'rewind:welcomed';

const STEPS = [
  {
    eyebrow: 'Welcome to Rewind',
    title: 'Real business decisions, replayed.',
    body: 'Each case is a real company at a real turning point, like Blockbuster facing Netflix or Fujifilm watching film disappear. Everything you read comes from dated public sources.',
  },
  {
    eyebrow: 'The goal',
    title: 'Practise judgment, not memory.',
    body: 'You only see what people knew at the time, so you can’t use hindsight. The aim is to make a good call with incomplete information, which is the skill consulting interviews test.',
  },
  {
    eyebrow: 'How to play',
    title: 'Read. Decide. Rewind.',
    body: '1. Read the story up to each date.\n2. When a decision comes up, pick a move, say who wins and loses, and how sure you are.\n3. At the end we rewind the tape: you see what really happened and get a score for your reasoning, kept separate from luck.',
  },
];

export function Welcome() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let seen = true;
    try {
      seen = localStorage.getItem(KEY) === '1';
    } catch {
      /* storage blocked: don't nag on every page */
    }
    if (seen) return;
    // Claim the screen now so guide hints wait until the welcome is closed.
    document.documentElement.dataset.welcome = 'open';
    let t: number | undefined;
    // Wait for the home intro animation to finish first.
    const tryOpen = () => {
      if (document.documentElement.dataset.intro === 'play') t = window.setTimeout(tryOpen, 300);
      else {
        document.documentElement.dataset.welcome = 'open';
        setOpen(true);
      }
    };
    t = window.setTimeout(tryOpen, 600);
    return () => clearTimeout(t);
  }, []);

  const close = () => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  // While the welcome is up, guide hints wait their turn.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.dataset.welcome = 'open';
    return () => {
      delete root.dataset.welcome;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    nextRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        try {
          localStorage.setItem(KEY, '1');
        } catch {
          /* ignore */
        }
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, step]);

  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-h"
            className="card w-full max-w-lg p-6 sm:p-8"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.45 }}
          >
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {STEPS.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-accent' : 'w-1.5 bg-label-3'}`} />
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -16 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.35 }}
              >
                <p className="t-eyebrow mt-5 text-accent">{s.eyebrow}</p>
                <h2 id="welcome-h" className="t-title-2 mt-1">{s.title}</h2>
                <p className="t-callout mt-3 whitespace-pre-line text-label">{s.body}</p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-7 flex items-center justify-between gap-3">
              <button type="button" onClick={close} className="pressable t-subhead min-h-11 rounded-full px-4 font-semibold text-label-2 hover:text-label">
                Skip
              </button>
              <div className="flex gap-2">
                {step > 0 && (
                  <button type="button" onClick={() => setStep(step - 1)} className="pressable t-subhead min-h-11 rounded-full bg-surface-2 px-5 font-semibold">
                    Back
                  </button>
                )}
                <button ref={nextRef} type="button" onClick={() => (last ? close() : setStep(step + 1))} className="pressable t-headline min-h-11 rounded-full btn-primary px-6">
                  {last ? 'Let’s go' : 'Next'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
