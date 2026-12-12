import { lazy } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { Button } from './components/common/Button';

const DashboardPage = lazy(() => import('./pages/Dashboard/DashboardPage'));
const AnalyticsPage = lazy(() => import('./pages/Analytics/AnalyticsPage'));
const UsersPage = lazy(() => import('./pages/Users/UsersPage'));
const ProductsPage = lazy(() => import('./pages/Products/ProductsPage'));
const OrdersPage = lazy(() => import('./pages/Orders/OrdersPage'));
const CustomersPage = lazy(() => import('./pages/Customers/CustomersPage'));
const TransactionsPage = lazy(
  () => import('./pages/Transactions/TransactionsPage')
);
const ReportsPage = lazy(() => import('./pages/Reports/ReportsPage'));
const MessagesPage = lazy(() => import('./pages/Messages/MessagesPage'));
const NotificationsPage = lazy(
  () => import('./pages/Notifications/NotificationsPage')
);
const SettingsPage = lazy(() => import('./pages/Settings/SettingsPage'));
const HelpPage = lazy(() => import('./pages/Help/HelpPage'));

function NotFoundPage() {
  return (
    <div className="surface-card flex min-h-[380px] flex-col items-center justify-center p-8 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-primary">
        404 · Route Not Found
      </p>
      <h1 className="mt-2 text-xl font-bold text-text-primary">
        This page doesn&apos;t exist in Nexus Admin
      </h1>
      <p className="mt-1 max-w-md text-xs text-text-secondary">
        Check the URL or return to the Executive Overview dashboard.
      </p>
      <Link to="/" className="mt-5">
        <Button variant="primary" size="sm">
          Return to Dashboard
        </Button>
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
