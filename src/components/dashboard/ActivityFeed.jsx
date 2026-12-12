import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CreditCard, UserPlus } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { Badge, getStatusBadgeVariant } from '../common/Badge';
import { cn, formatCurrency, formatDateTime } from '../../utils/formatters';

const TABS = [
  { id: 'activity', label: 'Admin Activity', icon: Activity },
  { id: 'customers', label: 'Recent Customers', icon: UserPlus },
  { id: 'transactions', label: 'Transactions', icon: CreditCard },
];

export function ActivityFeed({
  activityFeed = [],
  customers = [],
  transactions = [],
}) {
  const [activeTab, setActiveTab] = useState('activity');

  return (
    <section className="surface-card flex flex-col">
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">
            Recent Activity
          </h2>
          <p className="mt-0.5 text-xs text-text-secondary">
            Live operational stream across customers, billing, and admins
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Recent activity streams"
          className="inline-flex rounded-[var(--radius-md)] border border-border bg-bg-subtle/70 p-0.5 self-start sm:self-auto"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                activeTab === tab.id
                  ? 'bg-bg-surface text-text-primary shadow-xs'
                  : 'text-text-secondary hover:text-text-primary'
              )}
            >
              <tab.icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'activity' ? (
        <div className="divide-y divide-border">
          {activityFeed.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 px-5 py-3"
            >
              <div className="min-w-0">
                <p className="text-xs text-text-primary">
                  <strong className="font-semibold">{item.actor}</strong>{' '}
                  <span className="text-text-secondary">{item.action}</span>
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  {formatDateTime(item.timestamp)}
                </p>
              </div>
              <Badge variant="neutral">{item.target}</Badge>
            </div>
          ))}
        </div>
      ) : null}

      {activeTab === 'customers' ? (
        <div className="divide-y divide-border">
          {customers.slice(0, 6).map((cust) => (
            <Link
              key={cust.id}
              to={`/customers?search=${encodeURIComponent(cust.id)}`}
              className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-bg-hover/70"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Avatar src={cust.avatar} name={cust.fullName} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-text-primary">
                    {cust.fullName}
                  </p>
                  <p className="truncate text-[11px] text-text-muted">
                    {cust.email}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Badge variant={getStatusBadgeVariant(cust.segment)}>
                  {cust.segment}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      ) : null}

      {activeTab === 'transactions' ? (
        <div className="divide-y divide-border">
          {transactions.slice(0, 6).map((tx) => (
            <Link
              key={tx.id}
              to={`/transactions?search=${encodeURIComponent(tx.id)}`}
              className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-bg-hover/70"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-text-primary">
                  {tx.id} · {tx.customerName}
                </p>
                <p className="mt-0.5 text-[11px] text-text-muted">
                  {tx.paymentMethod} · {formatDateTime(tx.date)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <span className="text-xs font-semibold tabular-nums text-text-primary">
                  {formatCurrency(tx.amount)}
                </span>
                <Badge variant={getStatusBadgeVariant(tx.status)}>
                  {tx.status}
                </Badge>
              </div>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
