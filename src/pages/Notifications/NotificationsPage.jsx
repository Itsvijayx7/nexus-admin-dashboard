import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bell,
  ShoppingCart,
  UserPlus,
  CreditCard,
  AlertTriangle,
  ShieldAlert,
  Check,
  CheckCheck,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { SearchInput } from '../../components/common/SearchInput';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import {
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from '../../store/slices/notificationsSlice';
import { addToast } from '../../store/slices/uiSlice';
import { cn, formatDateTime } from '../../utils/formatters';

const TYPE_META = {
  order: { label: 'New Order', icon: ShoppingCart, color: 'bg-primary-soft text-primary' },
  customer: { label: 'Customer', icon: UserPlus, color: 'bg-info-soft text-info' },
  payment: { label: 'Payment', icon: CreditCard, color: 'bg-success-soft text-success' },
  stock: { label: 'Low Stock', icon: AlertTriangle, color: 'bg-warning-soft text-warning' },
  system: { label: 'System Alert', icon: ShieldAlert, color: 'bg-error-soft text-error' },
};

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'order', label: 'Orders' },
  { id: 'payment', label: 'Payments' },
  { id: 'stock', label: 'Low Stock' },
  { id: 'customer', label: 'Customers' },
  { id: 'system', label: 'System' },
];

export default function NotificationsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const notifications = useSelector((state) => state.notifications.items);

  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      if (filter === 'unread' && n.read) return false;
      if (!['all', 'unread'].includes(filter) && n.type !== filter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q)
      );
    });
  }, [notifications, filter, search]);

  const handleMarkAll = () => {
    dispatch(markAllNotificationsRead());
    dispatch(
      addToast({
        type: 'success',
        title: 'All notifications read',
        message: 'Inbox badge cleared.',
      })
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description={`Stay updated on orders, payouts, inventory thresholds, and system events (${unreadCount} unread).`}
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={CheckCheck}
            disabled={unreadCount === 0}
            onClick={handleMarkAll}
          >
            Mark all as read
          </Button>
        }
      />

      <div className="surface-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                'rounded-[var(--radius-md)] px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                filter === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-bg-subtle text-text-secondary hover:text-text-primary'
              )}
            >
              {tab.label}
              {tab.id === 'unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
            </button>
          ))}
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Filter notifications..."
          aria-label="Filter notifications"
          className="w-full lg:max-w-xs"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this view"
          description="You are all caught up, or try switching filter tabs."
          actionLabel={filter !== 'all' || search ? 'Show all notifications' : undefined}
          onAction={() => {
            setFilter('all');
            setSearch('');
          }}
        />
      ) : (
        <div className="surface-card divide-y divide-border overflow-hidden">
          {filtered.map((item) => {
            const meta = TYPE_META[item.type] || TYPE_META.system;
            const Icon = meta.icon;
            return (
              <div
                key={item.id}
                className={cn(
                  'flex flex-col gap-3 px-5 py-4 transition-colors sm:flex-row sm:items-center sm:justify-between',
                  !item.read ? 'bg-primary-soft/20' : 'hover:bg-bg-hover/60'
                )}
              >
                <div
                  className="flex min-w-0 flex-1 items-start gap-3.5 cursor-pointer"
                  onClick={() => {
                    dispatch(markNotificationRead(item.id));
                    if (item.route) navigate(item.route);
                  }}
                >
                  <div
                    className={cn(
                      'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)]',
                      meta.color
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-text-primary">
                        {item.title}
                      </p>
                      <Badge variant="neutral">{meta.label}</Badge>
                      {!item.read ? (
                        <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-text-secondary">
                      {item.message}
                    </p>
                    <p className="mt-1.5 text-[11px] text-text-muted">
                      {formatDateTime(item.timestamp)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  {!item.read ? (
                    <Button
                      variant="outline"
                      size="xs"
                      leftIcon={Check}
                      onClick={() => dispatch(markNotificationRead(item.id))}
                    >
                      Mark read
                    </Button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(deleteNotification(item.id));
                      dispatch(
                        addToast({
                          type: 'info',
                          title: 'Notification deleted',
                          duration: 2200,
                        })
                      );
                    }}
                    aria-label={`Delete notification ${item.title}`}
                    className="rounded-[var(--radius-sm)] p-1.5 text-text-muted transition-colors hover:bg-error-soft hover:text-error cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
