import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  Sun,
  Moon,
  User,
  Settings,
  HelpCircle,
  RotateCcw,
  CheckCheck,
  LogOut,
} from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import { GlobalSearch } from './GlobalSearch';
import { DateRangePicker } from '../common/DateRangePicker';
import { Dropdown } from '../common/Dropdown';
import { Avatar } from '../common/Avatar';
import { ConfirmDialog } from '../common/Modal';
import {
  toggleSidebar,
  setMobileDrawerOpen,
  setDateRange,
  addToast,
  resetSettings,
} from '../../store/slices/uiSlice';
import {
  markNotificationRead,
  markAllNotificationsRead,
  resetNotifications,
} from '../../store/slices/notificationsSlice';
import { resetUsers } from '../../store/slices/usersSlice';
import { resetProducts } from '../../store/slices/productsSlice';
import { resetOrders } from '../../store/slices/ordersSlice';
import { resetTransactions } from '../../store/slices/transactionsSlice';
import { resetMessages } from '../../store/slices/messagesSlice';
import { clearAllNexusStorage } from '../../utils/storage';
import { useThemeEffect } from '../../hooks/useAppHooks';
import { formatDateTime } from '../../utils/formatters';

export function TopNavbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeEffect();

  const sidebarCollapsed = useSelector((state) => state.ui.sidebarCollapsed);
  const dateRange = useSelector((state) => state.ui.dateRange);
  const profile = useSelector((state) => state.ui.settings.profile);
  const notifications = useSelector((state) => state.notifications.items);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('dark'));

  const handleResetDemo = () => {
    clearAllNexusStorage();
    dispatch(resetSettings());
    dispatch(resetUsers());
    dispatch(resetProducts());
    dispatch(resetOrders());
    dispatch(resetTransactions());
    dispatch(resetNotifications());
    dispatch(resetMessages());
    setConfirmResetOpen(false);
    dispatch(
      addToast({
        type: 'success',
        title: 'Demo workspace restored',
        message: 'All datasets and preferences were reset to defaults.',
      })
    );
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-bg-surface/95 px-4 backdrop-blur-sm sm:px-6 no-print">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => dispatch(setMobileDrawerOpen(true))}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-bg-surface text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-primary lg:hidden cursor-pointer"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Desktop Sidebar Collapse Toggle */}
          <button
            type="button"
            onClick={() => dispatch(toggleSidebar())}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-border bg-bg-surface text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-primary lg:inline-flex cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          <Breadcrumbs />

          <div className="hidden h-4 w-px bg-border xl:block" />

          <GlobalSearch />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block">
            <DateRangePicker
              value={dateRange}
              onChange={(next) => {
                dispatch(setDateRange(next));
                dispatch(
                  addToast({
                    type: 'info',
                    title: 'Date filter updated',
                    message: 'Analytics and dashboard metrics recalculated.',
                    duration: 2400,
                  })
                );
              }}
            />
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-border bg-bg-surface text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Notifications Dropdown */}
          <Dropdown
            open={notifOpen}
            onOpenChange={setNotifOpen}
            widthClass="w-80 sm:w-96"
            trigger={
              <button
                type="button"
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-border bg-bg-surface text-text-secondary transition-colors hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                ) : null}
              </button>
            }
          >
            <div className="p-1">
              <div className="flex items-center justify-between border-b border-border px-2.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-text-primary">
                    Notifications
                  </span>
                  {unreadCount > 0 ? (
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary">
                      {unreadCount} new
                    </span>
                  ) : null}
                </div>
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => dispatch(markAllNotificationsRead())}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                ) : null}
              </div>

              <div className="max-h-72 divide-y divide-border overflow-y-auto">
                {notifications.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      dispatch(markNotificationRead(item.id));
                      setNotifOpen(false);
                      navigate(item.route || '/notifications');
                    }}
                    className="flex w-full items-start gap-2.5 px-2.5 py-2.5 text-left transition-colors hover:bg-bg-subtle cursor-pointer"
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        item.read ? 'bg-transparent' : 'bg-primary'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-text-primary">
                        {item.title}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-text-secondary">
                        {item.message}
                      </p>
                      <p className="mt-1 text-[10px] text-text-muted">
                        {formatDateTime(item.timestamp)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="border-t border-border pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/notifications');
                  }}
                  className="w-full rounded-[var(--radius-sm)] py-1.5 text-center text-xs font-medium text-primary hover:bg-primary-soft/50 cursor-pointer"
                >
                  View all notifications
                </button>
              </div>
            </div>
          </Dropdown>

          {/* Profile Dropdown */}
          <Dropdown
            open={profileOpen}
            onOpenChange={setProfileOpen}
            widthClass="w-60"
            trigger={
              <button
                type="button"
                aria-label="Open profile menu"
                className="flex items-center gap-2 rounded-[var(--radius-md)] border border-border bg-bg-surface p-1 pr-2 transition-colors hover:bg-bg-subtle cursor-pointer"
              >
                <Avatar src={profile.avatar} name={profile.fullName} size="xs" />
                <span className="hidden max-w-[110px] truncate text-xs font-medium text-text-primary md:inline">
                  {profile.fullName}
                </span>
              </button>
            }
          >
            <div className="space-y-1 p-1">
              <div className="border-b border-border px-2.5 py-2">
                <p className="truncate text-xs font-semibold text-text-primary">
                  {profile.fullName}
                </p>
                <p className="truncate text-[11px] text-text-muted">
                  {profile.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings?tab=profile');
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs text-text-secondary hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
              >
                <User className="h-3.5 w-3.5" />
                Profile settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings?tab=appearance');
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs text-text-secondary hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
              >
                <Settings className="h-3.5 w-3.5" />
                Workspace preferences
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/help');
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs text-text-secondary hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Help &amp; shortcuts
              </button>
              <div className="my-1 border-t border-border" />
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setConfirmResetOpen(true);
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs text-text-secondary hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset demo data
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  dispatch(
                    addToast({
                      type: 'info',
                      title: 'Demo session active',
                      message:
                        'Nexus Admin runs as an authenticated frontend demo workspace.',
                    })
                  );
                }}
                className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs text-error hover:bg-error-soft/60 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out (Demo)
              </button>
            </div>
          </Dropdown>
        </div>
      </header>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleResetDemo}
        title="Reset demo workspace?"
        description="This restores all mock users, products, orders, transactions, notifications, messages, and settings in LocalStorage to their initial state."
        confirmLabel="Reset workspace"
        variant="warning"
      />
    </>
  );
}
