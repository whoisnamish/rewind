'use client'; // Error boundaries must be Client Components

import { GlassLink, GlassPress } from '@/components/site/Glass';
import { useEffect } from 'react';

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6" role="alert">
      <p className="t-eyebrow text-accent">Something went wrong</p>
      <h1 className="t-title-1 mt-2">The tape jammed</h1>
      <p className="t-callout mt-3 text-label-2">
        An unexpected error stopped this page. Your saved progress is kept in your browser, so trying again usually picks up where you left off.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <GlassPress size="lg" onPress={() => retry()}>Try again</GlassPress>
        <GlassLink size="lg" tone="neutral" href="/cases">Back to the library</GlassLink>
      </div>
      {error.digest && <p className="t-caption mt-6 text-label-3">Error reference: {error.digest}</p>}
    </div>
  );
}
