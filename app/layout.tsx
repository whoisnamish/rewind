import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { Backdrop } from '@/components/site/Backdrop';
import { GuideCursor } from '@/components/site/GuideCursor';
import { Welcome } from '@/components/site/Welcome';
import { HapticsRoot } from '@/components/site/HapticsRoot';
import { INTRO_SCRIPT } from '@/lib/intro';
import { SITE } from '@/lib/site';
import { cases } from '@/lib/content/cases';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: real strategy cases, replayed`, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: { type: 'website', siteName: SITE.name, title: `${SITE.name}: real strategy cases, replayed`, description: SITE.description },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfbfd' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

// Real figures for the drifting background, taken only from each case's first checkpoint so nothing is spoiled.
const shortMonth = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const FIGURES = [
  ...new Set(
    cases.flatMap((c) => c.checkpoints[0].evidence.flatMap((e) => (e.stat ? [e.stat.value] : [])).concat(shortMonth(c.checkpoints[0].date))),
  ),
];

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col text-label">
        {/* Decides before first paint whether the home intro plays, so the page never flashes first. */}
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <Backdrop figures={FIGURES} />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <GuideCursor />
        <Welcome />
        <HapticsRoot />
        <Analytics />
      </body>
    </html>
  );
}
