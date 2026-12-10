import { GlassLink } from '@/components/site/Glass';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <p className="t-eyebrow text-accent">404</p>
      <h1 className="t-title-1 mt-2">This page isn&apos;t on the tape</h1>
      <p className="t-callout mt-3 text-label-2">The link may be mistyped, or the case may have moved. Everything that exists is in the library.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <GlassLink size="lg" href="/cases">Browse cases</GlassLink>
        <GlassLink size="lg" tone="neutral" href="/">Home</GlassLink>
      </div>
    </div>
  );
}
