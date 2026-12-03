import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import portrait from '@/public/images/namish-oberoi.jpg';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About',
  description: 'Why Rewind exists, who built it, and how to report a mistake in a case.',
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="t-eyebrow text-accent">About</p>
      <h1 className="t-title-1 mt-1">Why I built Rewind</h1>

      <div className="t-callout mt-6 space-y-4 text-label-2 [&_strong]:text-label">
        {/* PLACEHOLDER: replace this paragraph with your own story, in your own words. */}
        <p className="rounded-2xl border border-dashed border-separator p-4">
          <strong>[Placeholder, write this yourself.]</strong> A few sentences on why you made this: what you noticed about case interview prep, why real history and incentives matter to you, and what you learned building it.
        </p>
        <p>
          Most case practice is invented and tidy. Real decisions are made by people with partial information and competing incentives, and the outcome is often decided by luck as much as by judgment. Rewind is a way to practise the part that can be practised: reading evidence, mapping incentives, committing to a call, and being honest about how sure you are.
        </p>
        <p>
          It is a free, open-source educational project. There are no accounts, no ads and no tracking cookies. Your scores never leave your browser.
        </p>
      </div>

      <h2 className="t-title-2 mt-14">Who made it</h2>
      <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
      <Image
        src={portrait}
        alt="Namish Oberoi"
        placeholder="blur"
        sizes="(min-width: 640px) 12rem, 10rem"
        className="h-40 w-40 shrink-0 rounded-full object-cover ring-1 ring-separator sm:h-48 sm:w-48"
      />
      <dl className="t-callout grid flex-1 gap-3 sm:grid-cols-[6rem_1fr]">
        <dt className="font-semibold">Built by</dt>
        <dd>{SITE.author}</dd>
        <dt className="font-semibold">LinkedIn</dt>
        <dd><a className="text-accent underline-offset-2 hover:underline" href={SITE.linkedin} rel="noopener">{SITE.linkedin.replace(/^https?:\/\/(www\.)?/, '')}</a></dd>
        <dt className="font-semibold">Email</dt>
        <dd><a className="text-accent underline-offset-2 hover:underline" href={`mailto:${SITE.email}`}>{SITE.email}</a></dd>
        <dt className="font-semibold">Code</dt>
        <dd><a className="text-accent underline-offset-2 hover:underline" href={SITE.repo} rel="noopener">{SITE.repo.replace(/^https?:\/\//, '')}</a></dd>
      </dl>
      </div>

      <h2 className="t-title-2 mt-14">Spotted a mistake?</h2>
      <p className="t-callout mt-4 text-label-2">
        Accuracy matters more than anything else here. If a fact, date or source looks wrong, please open an issue on GitHub with the case name, the card, and a link to a better source, or email{' '}
        <a className="text-accent underline-offset-2 hover:underline" href={`mailto:${SITE.email}`}>{SITE.email}</a>. Corrections are logged and credited.
      </p>

      <p className="t-callout mt-10 text-label-2">
        Want the details? Read the <Link href="/methodology" className="text-accent underline-offset-2 hover:underline">methodology</Link> and the <Link href="/disclaimer" className="text-accent underline-offset-2 hover:underline">disclaimer</Link>.
      </p>
    </article>
  );
}
