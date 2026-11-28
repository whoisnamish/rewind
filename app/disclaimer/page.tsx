import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description: 'Rewind is an independent educational tool. It is not affiliated with any company featured and is not investment, legal or business advice.',
};

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="t-eyebrow text-accent">Disclaimer</p>
      <h1 className="t-title-1 mt-1">What Rewind is, and isn&apos;t</h1>
      <div className="t-callout mt-6 space-y-5 text-label-2">
        <h2 className="t-headline pt-5 text-label">An educational tool</h2>
        <p>Rewind is an independent, non-commercial project for learning about business decisions. It is built for practice and discussion, nothing more.</p>

        <h2 className="t-headline pt-5 text-label">No affiliation</h2>
        <p>Rewind is not affiliated with, endorsed by or sponsored by any company, person or organization featured in its cases. Company names are used only to identify the subject of a historical case.</p>

        <h2 className="t-headline pt-5 text-label">Facts, summaries and judgment</h2>
        <p>Facts are summarized in original wording from public sources, each cited with a date and link. Summaries can contain mistakes, and sources can be wrong. Answer keys, outcome scores and lessons are the author&apos;s judgment, explained in each case, and reasonable people may disagree. Descriptions of real people cover their public roles and documented decisions only; nothing here is a claim about anyone&apos;s private motives or character.</p>

        <h2 className="t-headline pt-5 text-label">Not advice</h2>
        <p>Nothing on this site is investment, financial, legal or business advice. Do not make real decisions based on a Rewind score.</p>

        <h2 className="t-headline pt-5 text-label">Your data</h2>
        <p>Rewind has no accounts. Your progress and scores are saved only in your own browser&apos;s local storage and are never sent to a server. Share links contain only three numbers (decision quality, outcome match and Brier score) and the case name. The site uses Vercel Web Analytics, which counts page views without cookies and without identifying you.</p>

        <h2 className="t-headline pt-5 text-label">Corrections</h2>
        <p>If something is wrong, please report it through the About page. Corrections are made as quickly as possible.</p>
      </div>
    </article>
  );
}
