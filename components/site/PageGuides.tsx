'use client';

import { useEffect, useState } from 'react';
import { load, type StoreData } from '@/lib/storage/store';
import { Guide } from './Guide';

/** Reads this browser's progress once, after mount. */
function useStore() {
  const [store, setStore] = useState<StoreData | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read browser storage after mount
  useEffect(() => setStore(load()), []);
  return store;
}

function inProgress(store: StoreData) {
  return Object.values(store.progress).find((p) => !p.finished);
}

/** Home: greet new visitors, or send returning players back to where they were. */
export function HomeGuide({ titles, featured }: { titles: Record<string, string>; featured: string }) {
  const store = useStore();
  if (!store) return null;
  const open = inProgress(store);
  const done = new Set(store.results.map((r) => r.caseId)).size;
  if (open && titles[open.caseId]) {
    return <Guide target="#home-library" delay={1200} text={`Welcome back. You're part-way through ${titles[open.caseId]}. Pick it up from the library.`} />;
  }
  if (done) {
    return <Guide target="#home-library" delay={1200} text={`You've finished ${done} case${done === 1 ? '' : 's'}. There's more waiting in the library.`} />;
  }
  return <Guide target="#home-start" delay={1200} once="home-new" text={`New here? Start with ${titles[featured]}. It takes about 15 minutes.`} />;
}

/** Library: point at the case you left half-done, or at the first card. */
export function LibraryGuide({ firstId, titles }: { firstId?: string; titles: Record<string, string> }) {
  const store = useStore();
  if (!store || !firstId) return null;
  const open = inProgress(store);
  if (open && titles[open.caseId]) {
    return (
      <Guide
        target={`[data-case-id="${open.caseId}"] h2`}
        delay={900}
        text={`You left ${titles[open.caseId]} at checkpoint ${open.reached + 1}. Jump back in.`}
      />
    );
  }
  return (
    <Guide
      target={`[data-case-id="${firstId}"] h2`}
      delay={900}
      once="library-first"
      text="Each card is a real decision from history. Bonus cases put you in the advisor's seat."
    />
  );
}

/** Record: explain the page, or say how to fill it. */
export function RecordGuide() {
  const store = useStore();
  if (!store) return null;
  const n = store.results.length;
  return (
    <Guide
      target="#record-h"
      delay={900}
      text={n ? `${n} finished run${n === 1 ? '' : 's'} so far. Here's how your calls compare with what really happened.` : 'Finish a case and your scores land here. Nothing leaves this browser.'}
    />
  );
}
