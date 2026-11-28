import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
      <p className="t-eyebrow text-accent">404</p>
      <h1 className="t-title-1 mt-2">This page isn&apos;t on the tape</h1>
      <p className="t-callout mt-3 text-label-2">The link may be mistyped, or the case may have moved. Everything that exists is in the library.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/cases" className="pressable t-headline inline-flex min-h-12 items-center rounded-full btn-primary px-6">Browse cases</Link>
        <Link href="/" className="pressable t-headline inline-flex min-h-12 items-center rounded-full bg-surface-2 px-6">Home</Link>
      </div>
    </div>
  );
}
