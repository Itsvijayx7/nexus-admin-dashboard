import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Search,
  Users,
  Package,
  ShoppingCart,
  CreditCard,
  ArrowRight,
  X,
} from 'lucide-react';
import { formatCurrency, cn } from '../../utils/formatters';

function HighlightText({ text, query }) {
  const str = String(text || '');
  const q = query.trim();
  if (!q) return str;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = str.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark
        key={idx}
        className="rounded bg-primary-soft px-0.5 font-semibold text-primary"
      >
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

const SUGGESTION_CHIPS = ['Super Admin', 'Sony', 'ORD-9001', 'Stripe', 'Pending'];

export function GlobalSearch() {
  const navigate = useNavigate();
  const users = useSelector((state) => state.users.items);
  const products = useSelector((state) => state.products.items);
  const orders = useSelector((state) => state.orders.items);
  const transactions = useSelector((state) => state.transactions.items);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleGlobalShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const userHits = users
      .filter(
        (u) =>
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q) ||
          u.role.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((u) => ({
        key: `user-${u.id}`,
        category: 'Users',
        icon: Users,
        title: u.fullName,
        subtitle: `${u.id} · ${u.role} · ${u.email}`,
        meta: u.status,
        to: `/users?search=${encodeURIComponent(u.id)}`,
      }));

    const productHits = products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((p) => ({
        key: `prod-${p.id}`,
        category: 'Products',
        icon: Package,
        title: p.name,
        subtitle: `${p.sku} · ${p.category} · ${p.brand}`,
        meta: formatCurrency(p.price),
        to: `/products?search=${encodeURIComponent(p.id)}`,
      }));

    const orderHits = orders
      .filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.status.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((o) => ({
        key: `ord-${o.id}`,
        category: 'Orders',
        icon: ShoppingCart,
        title: `${o.id} — ${o.customerName}`,
        subtitle: `${o.items.length} items · ${o.status}`,
        meta: formatCurrency(o.totalAmount),
        to: `/orders?search=${encodeURIComponent(o.id)}`,
      }));

    const txHits = transactions
      .filter(
        (t) =>
          t.id.toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q) ||
          t.paymentMethod.toLowerCase().includes(q) ||
          t.status.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .map((t) => ({
        key: `tx-${t.id}`,
        category: 'Transactions',
        icon: CreditCard,
        title: `${t.id} — ${t.customerName}`,
        subtitle: `${t.paymentMethod} · ${t.status}`,
        meta: formatCurrency(t.amount),
        to: `/transactions?search=${encodeURIComponent(t.id)}`,
      }));

    return [...userHits, ...productHits, ...orderHits, ...txHits];
  }, [query, users, products, orders, transactions]);

  const handleSelect = (item) => {
    setOpen(false);
    setQuery('');
    navigate(item.to);
  };

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') setOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex] || results[0];
      if (target) handleSelect(target);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xs sm:max-w-sm">
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-label="Global search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search users, products, orders..."
          className="h-9 w-full rounded-[var(--radius-md)] border border-border bg-bg-subtle/60 pl-9 pr-14 text-xs text-text-primary placeholder:text-text-muted transition-colors focus:border-primary focus:bg-bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Clear global search"
            className="absolute right-2 rounded p-0.5 text-text-muted hover:text-text-primary cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="pointer-events-none absolute right-2 hidden rounded border border-border bg-bg-surface px-1.5 py-0.5 font-mono text-[10px] text-text-muted sm:inline-block">
            ⌘K
          </kbd>
        )}
      </div>

      {open ? (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-2 max-h-96 overflow-y-auto rounded-[var(--radius-lg)] border border-border bg-bg-elevated p-2 shadow-lg sm:w-[420px]"
        >
          {!query.trim() ? (
            <div className="p-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                Quick suggestions
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUGGESTION_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setQuery(chip);
                      setActiveIndex(0);
                    }}
                    className="rounded-full border border-border bg-bg-surface px-2.5 py-1 text-xs text-text-secondary transition-colors hover:border-primary hover:text-primary cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[11px] text-text-muted">
                Use ↑↓ arrows to navigate results and Enter to open.
              </p>
            </div>
          ) : results.length === 0 ? (
            <div className="px-3 py-6 text-center">
              <p className="text-xs font-medium text-text-primary">
                No matches for "{query}"
              </p>
              <p className="mt-1 text-[11px] text-text-muted">
                Try searching by ID (USR-1001, ORD-9001), product name, or payment method.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, idx) => {
                const Icon = item.icon;
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(item)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-[var(--radius-md)] px-2.5 py-2 text-left transition-colors cursor-pointer',
                      isActive ? 'bg-primary-soft/70' : 'hover:bg-bg-subtle'
                    )}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-bg-surface text-text-secondary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-medium text-text-primary">
                          <HighlightText text={item.title} query={query} />
                        </span>
                        <span className="rounded bg-bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-text-muted">
                          {item.category}
                        </span>
                      </div>
                      <p className="truncate text-[11px] text-text-secondary">
                        <HighlightText text={item.subtitle} query={query} />
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-xs font-medium tabular-nums text-text-primary">
                        {item.meta}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-text-muted" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
