import Link from 'next/link';
import { SITE } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="site-footer mt-24 border-t border-separator">
      <div className="mx-auto grid max-w-[88rem] gap-6 px-4 py-10 sm:px-6 md:grid-cols-[2fr_1fr]">
        <p className="t-footnote max-w-xl text-label-2">
          <strong className="font-semibold text-label">Educational tool.</strong> Rewind is not affiliated with any company featured.
          Facts are summarized from public sources and cited on every card. Nothing here is investment or business advice.{' '}
          <Link href="/disclaimer" className="text-accent underline-offset-2 hover:underline">
            Full disclaimer
          </Link>
        </p>
        <ul className="t-footnote flex flex-wrap gap-x-5 gap-y-2 text-label-2 md:justify-end">
          <li><Link className="inline-flex min-h-11 items-center hover:text-label" href="/methodology">Methodology</Link></li>
          <li><Link className="inline-flex min-h-11 items-center hover:text-label" href="/about">About</Link></li>
          <li><Link className="inline-flex min-h-11 items-center hover:text-label" href="/disclaimer">Disclaimer</Link></li>
          <li><a className="inline-flex min-h-11 items-center hover:text-label" href={SITE.repo} rel="noopener">GitHub</a></li>
        </ul>
      </div>
    </footer>
  );
}
