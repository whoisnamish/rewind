import { GlassCard } from '@/components/liquid-glass/glass-card';
import type { StakeholderView } from '@/lib/player/visibility';
import { formatDate } from '@/lib/player/visibility';

const GROUP_LABEL: Record<StakeholderView['group'], string> = {
  executive: 'Leadership',
  board: 'Board',
  shareholder: 'Shareholder',
  lender: 'Lenders',
  employees: 'Employees',
  supplier: 'Supplier',
  customers: 'Customers',
  regulator: 'Regulator',
  disruptor: 'Disruptor',
  partner: 'Partner',
  other: 'Other',
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

export function StakeholderBoard({ people }: { people: StakeholderView[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(16rem,1fr))]" aria-label="Stakeholders">
      {people.map((p) => (
        <li key={p.id}><GlassCard className="flex flex-col p-4 h-full rounded-[22px]">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[0.75rem] font-semibold ${
                p.group === 'disruptor' ? 'bg-loses-soft text-loses' : 'bg-surface-2 text-label-2'
              }`}
            >
              {initials(p.name)}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="t-headline leading-tight">{p.name}</h3>
                {p.isNew && <span className="t-caption shrink-0 rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">New</span>}
              </div>
              <p className="t-caption font-semibold text-label-2">{GROUP_LABEL[p.group]}</p>
            </div>
          </div>
          <p className="t-subhead mt-3">
            <span className="font-semibold">Wants: </span>
            {p.wants}
          </p>
          {p.latestChange && (
            <p className={`t-footnote mt-2 rounded-lg px-2.5 py-1.5 ${p.latestChange.isNew ? 'bg-accent-soft text-label' : 'bg-surface-2 text-label-2'}`}>
              <time className="tabular font-semibold" dateTime={p.latestChange.date}>
                {formatDate(p.latestChange.date, 'short')}:
              </time>{' '}
              {p.latestChange.change}
            </p>
          )}
          {/* Role and pay are useful but secondary, so they sit one tap away. */}
          <details className="group mt-auto pt-3">
            <summary className="t-footnote cursor-pointer list-none font-semibold text-accent [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">More</span>
              <span className="hidden group-open:inline">Less</span>
            </summary>
            <p className="t-footnote mt-2 text-label-2">{p.role}</p>
            {p.pay && (
              <p className="t-footnote mt-1.5 text-label-2">
                <span className="font-semibold text-label">Pay: </span>
                {p.pay}
              </p>
            )}
          </details>
        </GlassCard></li>
      ))}
    </ul>
  );
}
