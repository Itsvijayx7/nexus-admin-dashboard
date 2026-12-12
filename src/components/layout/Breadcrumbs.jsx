import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const ROUTE_LABELS = {
  '': 'Dashboard',
  analytics: 'Analytics',
  users: 'Users',
  products: 'Products',
  orders: 'Orders',
  customers: 'Customers',
  transactions: 'Transactions',
  reports: 'Reports',
  messages: 'Messages',
  notifications: 'Notifications',
  settings: 'Settings',
  help: 'Help & Support',
};

const PARENT_GROUPS = {
  products: 'Commerce',
  orders: 'Commerce',
  customers: 'Commerce',
  transactions: 'Commerce',
  messages: 'Inbox',
  notifications: 'Inbox',
};

export function Breadcrumbs() {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);
  const currentKey = segments[0] || '';
  const currentLabel = ROUTE_LABELS[currentKey] || 'Overview';
  const groupLabel = PARENT_GROUPS[currentKey];

  return (
    <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-xs md:flex">
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-text-muted transition-colors hover:text-text-primary"
      >
        <Home className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Nexus</span>
      </Link>
      {groupLabel ? (
        <>
          <ChevronRight className="h-3.5 w-3.5 text-text-muted/60" aria-hidden="true" />
          <span className="text-text-muted">{groupLabel}</span>
        </>
      ) : null}
      <ChevronRight className="h-3.5 w-3.5 text-text-muted/60" aria-hidden="true" />
      <span className="font-medium text-text-primary">{currentLabel}</span>
    </nav>
  );
}
