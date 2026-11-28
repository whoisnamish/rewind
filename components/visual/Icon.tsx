/** Small line icons used across the site. Decorative: always aria-hidden. */
export type IconName = 'clock' | 'people' | 'scale' | 'gauge' | 'alert' | 'doc' | 'rules' | 'gift' | 'quote' | 'mark' | 'lock';

const PATHS: Record<IconName, React.ReactNode> = {
  clock: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  people: (<><circle cx="8.5" cy="8" r="3.25" /><circle cx="16.5" cy="9.5" r="2.5" /><path d="M2.75 20c.75-3.25 3-5 5.75-5s5 1.75 5.75 5M15 15.25c2.75-.25 5 1 5.75 4.75" /></>),
  scale: (<><path d="M12 4v16M5 20h14M6 8h12" /><path d="M6 8 3 14h6L6 8ZM18 8l-3 6h6l-3-6Z" /></>),
  gauge: (<><path d="M4 16a8 8 0 1 1 16 0" /><path d="m12 16 4-5" /><circle cx="12" cy="16" r="1" /></>),
  alert: (<><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 10v4.5M12 17.5v.01" /></>),
  doc: (<><path d="M6 2.75h8.5L19 7.25v14H6z" /><path d="M14 2.75v4.5h5M9 12h7M9 15.5h5" /></>),
  rules: (<><path d="M4 6.5h16M4 12h16M4 17.5h10" /><path d="m16 17 2 2 3.5-4" /></>),
  gift: (<><path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13" /><path d="M12 7c-1.5-3.5-5-3.5-5-1.25S10 7 12 7Zm0 0c1.5-3.5 5-3.5 5-1.25S14 7 12 7Z" /></>),
  quote: (<><path d="M4 5h16v11H9l-5 4V5Z" /><path d="M8.5 9.5h7M8.5 12.5h4.5" /></>),
  mark: (<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.25" /></>),
  lock: (<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" /></>),
};

export function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

/** An icon in a soft blue tile. */
export function IconTile({ name, className = '' }: { name: IconName; className?: string }) {
  return (
    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,var(--accent-soft),transparent)] text-accent ring-1 ring-separator ${className}`}>
      <Icon name={name} className="h-5 w-5" />
    </span>
  );
}
