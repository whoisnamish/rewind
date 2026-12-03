/** Site-wide constants. Set NEXT_PUBLIC_SITE_URL in Vercel once the domain is known. */
export const SITE = {
  name: 'Rewind',
  tagline: 'Replay real business decisions, then see what actually happened.',
  description:
    'A detective-style strategy case tool. Step through real disruption decisions seeing only what was known at the time, read the stakeholders’ incentives, make the call, then rewind to see what happened and why.',
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rewind-cases.vercel.app').replace(/\/$/, ''),
  // Placeholders for the owner to fill in.
  author: 'Namish Oberoi',
  repo: 'https://github.com/whoisnamish/rewind',
  linkedin: 'https://www.linkedin.com/in/namishoberoi/',
  email: 'namishoberoi2008@gmail.com',
} as const;

export const NAV = [
  { href: '/cases', label: 'Cases' },
  { href: '/record', label: 'My Record' },
  { href: '/methodology', label: 'Methodology' },
  { href: '/about', label: 'About' },
] as const;
