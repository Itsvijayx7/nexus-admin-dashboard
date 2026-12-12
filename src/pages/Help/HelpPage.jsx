import { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ChevronDown,
  ChevronUp,
  Keyboard,
  LifeBuoy,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { addToast } from '../../store/slices/uiSlice';
import { readStorage, writeStorage, STORAGE_KEYS } from '../../utils/storage';
import { formatDateTime } from '../../utils/formatters';

const FAQS = [
  {
    q: 'How do global date range filters affect dashboard metrics?',
    a: 'Changing the date range picker in the top bar or Analytics page recalculates KPI totals, comparison deltas, revenue trajectories, traffic shares, and order counts dynamically.',
  },
  {
    q: 'Where are user, product, and order changes stored?',
    a: 'Nexus Admin uses an async mock service layer backed by versioned browser LocalStorage. Use "Reset demo data" in the profile dropdown to restore initial seed datasets anytime.',
  },
  {
    q: 'How do I export filtered data or print reports?',
    a: 'Every management table (Users, Products, Orders, Customers, Transactions) includes an "Export CSV" action respecting current search and filters. The Reports Center also provides a print-optimized layout.',
  },
  {
    q: 'What keyboard shortcuts are supported?',
    a: 'Press Ctrl+K / Cmd+K anywhere to focus Global Search, use Arrow keys to navigate live suggestions across Users, Products, Orders, and Transactions, and press Escape to close modals or drawers.',
  },
];

const ticketSchema = z.object({
  subject: z.string().trim().min(4, 'Subject must be at least 4 characters'),
  category: z.enum(['Technical', 'Billing', 'Account Access', 'Feature Request']),
  priority: z.enum(['Normal', 'High', 'Urgent']),
  details: z.string().trim().min(10, 'Please provide at least 10 characters'),
});

export default function HelpPage() {
  const dispatch = useDispatch();
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [tickets, setTickets] = useState(() =>
    readStorage(STORAGE_KEYS.TICKETS, [
      {
        id: 'TCK-401',
        subject: 'Custom webhook endpoint verification',
        category: 'Technical',
        priority: 'Normal',
        status: 'Resolved',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      },
    ])
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      subject: '',
      category: 'Technical',
      priority: 'Normal',
      details: '',
    },
  });

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
    );
  }, [search]);

  const onSubmitTicket = (values) => {
    const created = {
      id: `TCK-${402 + tickets.length}`,
      subject: values.subject,
      category: values.category,
      priority: values.priority,
      status: 'Open (Demo)',
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...tickets];
    setTickets(next);
    writeStorage(STORAGE_KEYS.TICKETS, next);
    reset();
    dispatch(
      addToast({
        type: 'success',
        title: `Ticket ${created.id} submitted`,
        message: 'Saved to local support queue.',
      })
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Help & Support"
        description="Browse platform documentation, keyboard shortcuts, system status, and submit support tickets."
      />

      {/* System Status Banner */}
      <div className="surface-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
        {[
          { name: 'Analytics Engine', status: 'Operational · 99.98%' },
          { name: 'Checkout & Webhooks', status: 'Operational · 42ms' },
          { name: 'Catalog Edge Cache', status: 'Operational · Synced' },
        ].map((svc) => (
          <div
            key={svc.name}
            className="flex items-center justify-between rounded-[var(--radius-md)] border border-border bg-bg-subtle/40 px-3.5 py-2.5"
          >
            <span className="text-xs font-medium text-text-primary">
              {svc.name}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {svc.status}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Knowledge Base + Shortcuts */}
        <div className="space-y-6 xl:col-span-7">
          <section className="surface-card p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <LifeBuoy className="h-4.5 w-4.5 text-primary" />
                <h2 className="text-sm font-semibold text-text-primary">
                  Frequently Asked Questions
                </h2>
              </div>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search help articles..."
                aria-label="Search help articles"
                className="w-full sm:w-56"
              />
            </div>

            <div className="divide-y divide-border">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={faq.q} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-3 text-left text-xs font-semibold text-text-primary sm:text-sm cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-text-muted" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-text-muted" />
                      )}
                    </button>
                    {isOpen ? (
                      <p className="mt-2 text-xs leading-relaxed text-text-secondary">
                        {faq.a}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="surface-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Keyboard className="h-4.5 w-4.5 text-primary" />
              <h2 className="text-sm font-semibold text-text-primary">
                Keyboard Shortcuts
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
              {[
                { keys: '⌘K / Ctrl+K', desc: 'Open Global Search' },
                { keys: '↑ / ↓', desc: 'Navigate search suggestions' },
                { keys: 'Enter', desc: 'Open highlighted search match' },
                { keys: 'Esc', desc: 'Close modal, drawer, or search' },
              ].map((sc) => (
                <div
                  key={sc.keys}
                  className="flex items-center justify-between rounded-[var(--radius-md)] border border-border px-3 py-2"
                >
                  <span className="text-text-secondary">{sc.desc}</span>
                  <kbd className="rounded border border-border bg-bg-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-text-primary">
                    {sc.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Support Ticket Form & History */}
        <div className="space-y-6 xl:col-span-5">
          <form
            onSubmit={handleSubmit(onSubmitTicket)}
            className="surface-card space-y-4 p-5"
            noValidate
          >
            <div>
              <h2 className="text-sm font-semibold text-text-primary">
                Submit Support Ticket
              </h2>
              <p className="mt-0.5 text-xs text-text-secondary">
                Create a tracked request for the Nexus Platform Engineering team.
              </p>
            </div>
            <Input
              label="Subject"
              placeholder="Briefly describe your issue"
              error={errors.subject?.message}
              {...register('subject')}
            />
            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Category"
                options={[
                  'Technical',
                  'Billing',
                  'Account Access',
                  'Feature Request',
                ]}
                error={errors.category?.message}
                {...register('category')}
              />
              <Select
                label="Priority"
                options={['Normal', 'High', 'Urgent']}
                error={errors.priority?.message}
                {...register('priority')}
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-text-secondary">
                Details
              </label>
              <textarea
                rows={4}
                placeholder="Include steps to reproduce or affected record IDs..."
                className="w-full rounded-[var(--radius-md)] border border-border bg-bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25"
                {...register('details')}
              />
              {errors.details?.message ? (
                <p className="text-xs text-error">{errors.details.message}</p>
              ) : null}
            </div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              rightIcon={Send}
              className="w-full"
            >
              Submit Request
            </Button>
          </form>

          <section className="surface-card overflow-hidden">
            <div className="border-b border-border px-5 py-3.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Recent Tickets ({tickets.length})
              </h3>
            </div>
            <div className="divide-y divide-border">
              {tickets.slice(0, 4).map((tck) => (
                <div
                  key={tck.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-text-primary">
                      {tck.id} · {tck.subject}
                    </p>
                    <p className="mt-0.5 text-[11px] text-text-muted">
                      {tck.category} · {formatDateTime(tck.createdAt)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      tck.status.includes('Resolved') ? 'success' : 'primary'
                    }
                  >
                    {tck.status}
                  </Badge>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
