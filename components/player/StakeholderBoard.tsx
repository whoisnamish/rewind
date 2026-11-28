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
    <ul className="grid gap-3 sm:grid-cols-2" aria-label="Stakeholders">
      {people.map((p) => (
        <li key={p.id} className="card flex gap-3 p-4">
          <span
            aria-hidden="true"
            className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-[0.8125rem] font-semibold ${
              p.group === 'disruptor' ? 'bg-loses-soft text-loses' : 'bg-surface-2 text-label-2'
            }`}
          >
            {initials(p.name)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="t-headline">{p.name}</h3>
              {p.isNew && <span className="t-caption rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">New</span>}
            </div>
            <p className="t-footnote text-label-2">
              <span className="font-semibold">{GROUP_LABEL[p.group]}</span> · {p.role}
            </p>
            <p className="t-subhead mt-2">
              <span className="font-semibold">Wants: </span>
              {p.wants}
            </p>
            {p.pay && (
              <p className="t-footnote mt-1.5 text-label-2">
                <span className="font-semibold text-label">Pay: </span>
                {p.pay}
              </p>
            )}
            {p.latestChange && (
              <p className={`t-footnote mt-2 rounded-lg px-2.5 py-1.5 ${p.latestChange.isNew ? 'bg-accent-soft text-label' : 'bg-surface-2 text-label-2'}`}>
                <time className="tabular font-semibold" dateTime={p.latestChange.date}>
                  {formatDate(p.latestChange.date, 'short')}:
                </time>{' '}
                {p.latestChange.change}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
