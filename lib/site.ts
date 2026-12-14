/** Site-wide constants. NEXT_PUBLIC_SITE_URL wins; on Vercel the production domain is used automatically. */
export const SITE = {
  name: 'Rewind',
  tagline: 'Replay real business decisions, then see what actually happened.',
  description:
    'A detective-style strategy case tool. Step through real disruption decisions seeing only what was known at the time, read the stakeholders’ incentives, make the call, then rewind to see what happened and why.',
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://rewind-lemon.vercel.app')
  ).replace(/\/$/, ''),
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
