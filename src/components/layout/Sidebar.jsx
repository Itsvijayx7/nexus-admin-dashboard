import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  Package,
  ShoppingCart,
  UserCheck,
  CreditCard,
  FileSpreadsheet,
  MessageSquare,
  Bell,
  Settings,
  HelpCircle,
  ChevronDown,
  ChevronRight,
  Store,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Avatar } from '../common/Avatar';
import { Tooltip } from '../common/Tooltip';
import { setMobileDrawerOpen } from '../../store/slices/uiSlice';
import { cn } from '../../utils/formatters';

function NexusLogo({ collapsed }) {
  return (
    <div className="flex items-center gap-2.5 overflow-hidden">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-primary text-white shadow-xs">
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 fill-current" aria-hidden="true">
          <path d="M5 19V5h3.1l7.8 9.9V5H19v14h-3.1L8.1 9.1V19H5Z" />
        </svg>
      </div>
      {!collapsed ? (
        <div className="flex flex-col leading-none">
          <span className="text-sm font-bold tracking-tight text-text-primary">
            NEXUS
          </span>
          <span className="text-[10px] font-semibold tracking-widest text-primary">
            ADMIN
          </span>
        </div>
      ) : null}
    </div>
  );
}

function SidebarNavItem({ item, collapsed, onNavigate }) {
  const linkContent = (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
          collapsed ? 'justify-center px-2' : '',
          isActive
            ? 'bg-primary-soft text-primary'
            : 'text-text-secondary hover:bg-bg-subtle hover:text-text-primary'
        )
      }
    >
      <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      {!collapsed ? (
        <>
          <span className="flex-1 truncate">{item.label}</span>
          {item.badge > 0 ? (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-white tabular-nums">
              {item.badge > 99 ? '99+' : item.badge}
            </span>
          ) : null}
        </>
      ) : null}
    </NavLink>
  );

  if (collapsed) {
    return (
      <Tooltip content={item.badge > 0 ? `${item.label} (${item.badge})` : item.label}>
        <div className="w-full">{linkContent}</div>
      </Tooltip>
    );
  }

  return linkContent;
}

function SidebarContent({ collapsed = false, isMobile = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const profile = useSelector((state) => state.ui.settings.profile);
  const unreadNotifications = useSelector(
    (state) => state.notifications.items.filter((n) => !n.read).length
  );
  const unreadMessages = useSelector((state) =>
    state.messages.conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)
  );

  const [openGroups, setOpenGroups] = useState({
    commerce: true,
    communication: true,
  });

  const closeMobile = () => {
    if (isMobile) dispatch(setMobileDrawerOpen(false));
  };

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const commerceItems = [
    { label: 'Products', to: '/products', icon: Package },
    { label: 'Orders', to: '/orders', icon: ShoppingCart },
    { label: 'Customers', to: '/customers', icon: UserCheck },
    { label: 'Transactions', to: '/transactions', icon: CreditCard },
  ];

  const isCommerceActive = commerceItems.some((item) =>
    location.pathname.startsWith(item.to)
  );

  const primaryItems = [
    { label: 'Dashboard', to: '/', icon: LayoutDashboard },
    { label: 'Analytics', to: '/analytics', icon: BarChart3 },
    { label: 'Users', to: '/users', icon: Users },
    { label: 'Reports', to: '/reports', icon: FileSpreadsheet },
  ];

  const commItems = [
    { label: 'Messages', to: '/messages', icon: MessageSquare, badge: unreadMessages },
    {
      label: 'Notifications',
      to: '/notifications',
      icon: Bell,
      badge: unreadNotifications,
    },
  ];

  const systemItems = [
    { label: 'Settings', to: '/settings', icon: Settings },
    { label: 'Help and Support', to: '/help', icon: HelpCircle },
  ];

  return (
    <div className="flex h-full flex-col bg-bg-sidebar">
      {/* Brand header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-border px-4',
          collapsed ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <button
          type="button"
          onClick={() => {
            navigate('/');
            closeMobile();
          }}
          className="flex items-center text-left focus:outline-none cursor-pointer"
          aria-label="Nexus Admin Home"
        >
          <NexusLogo collapsed={collapsed} />
        </button>
        {isMobile ? (
          <button
            type="button"
            onClick={closeMobile}
            aria-label="Close navigation menu"
            className="rounded-[var(--radius-sm)] p-1.5 text-text-muted hover:bg-bg-subtle hover:text-text-primary cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Navigation scroll area */}
      <nav
        aria-label="Primary Sidebar Navigation"
        className="flex-1 space-y-4 overflow-y-auto px-3 py-4"
      >
        {/* Core */}
        <div className="space-y-1">
          {!collapsed ? (
            <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Overview
            </p>
          ) : null}
          {primaryItems.map((item) => (
            <SidebarNavItem
              key={item.to}
              item={item}
              collapsed={collapsed}
              onNavigate={closeMobile}
            />
          ))}
        </div>

        {/* Nested Commerce Section */}
        <div className="space-y-1">
          {!collapsed ? (
            <button
              type="button"
              onClick={() => toggleGroup('commerce')}
              aria-expanded={openGroups.commerce}
              className={cn(
                'flex w-full items-center justify-between rounded-[var(--radius-md)] px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer',
                isCommerceActive
                  ? 'text-primary'
                  : 'text-text-muted hover:text-text-primary'
              )}
            >
              <span className="flex items-center gap-1.5">
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                Commerce
              </span>
              {openGroups.commerce ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <div className="my-2 border-t border-border" />
          )}

          {collapsed || openGroups.commerce ? (
            <div
              className={cn(
                'space-y-1',
                !collapsed ? 'ml-2 border-l border-border pl-2' : ''
              )}
            >
              {commerceItems.map((item) => (
                <SidebarNavItem
                  key={item.to}
                  item={item}
                  collapsed={collapsed}
                  onNavigate={closeMobile}
                />
              ))}
            </div>
          ) : null}
        </div>

        {/* Communication */}
        <div className="space-y-1">
          {!collapsed ? (
            <button
              type="button"
              onClick={() => toggleGroup('communication')}
              aria-expanded={openGroups.communication}
              className="flex w-full items-center justify-between rounded-[var(--radius-md)] px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-muted transition-colors hover:text-text-primary cursor-pointer"
            >
              <span>Inbox</span>
              {openGroups.communication ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <div className="my-2 border-t border-border" />
          )}
          {collapsed || openGroups.communication ? (
            <div className="space-y-1">
              {commItems.map((item) => (
                <SidebarNavItem
                  key={item.to}
                  item={item}
                  collapsed={collapsed}
                  onNavigate={closeMobile}
                />
              ))}
            </div>
          ) : null}
        </div>

        {/* System */}
        <div className="space-y-1">
          {!collapsed ? (
            <p className="px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              System
            </p>
          ) : (
            <div className="my-2 border-t border-border" />
          )}
          {systemItems.map((item) => (
            <SidebarNavItem
              key={item.to}
              item={item}
              collapsed={collapsed}
              onNavigate={closeMobile}
            />
          ))}
        </div>
      </nav>

      {/* Profile Footer */}
      <div className="shrink-0 border-t border-border p-3">
        <button
          type="button"
          onClick={() => {
            navigate('/settings?tab=profile');
            closeMobile();
          }}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-[var(--radius-md)] p-2 text-left transition-colors hover:bg-bg-subtle cursor-pointer',
            collapsed ? 'justify-center p-1.5' : ''
          )}
          aria-label="Open profile settings"
        >
          <Avatar src={profile.avatar} name={profile.fullName} size="sm" />
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-text-primary">
                {profile.fullName}
              </p>
              <p className="truncate text-[11px] text-text-muted">
                {profile.title}
              </p>
            </div>
          ) : null}
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const dispatch = useDispatch();
  const collapsed = useSelector((state) => state.ui.sidebarCollapsed);
  const mobileOpen = useSelector((state) => state.ui.mobileDrawerOpen);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col lg:shrink-0 border-r border-border transition-[width] duration-200 ease-out no-print',
          collapsed ? 'w-[72px]' : 'w-[260px]'
        )}
      >
        <SidebarContent collapsed={collapsed} />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => dispatch(setMobileDrawerOpen(false))}
              className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border shadow-xl"
            >
              <SidebarContent collapsed={false} isMobile />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
