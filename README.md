# Nexus Admin Dashboard

A modern, responsive enterprise SaaS administration and analytics platform built with React, Vite, Tailwind CSS, Redux Toolkit, and Recharts. Designed around the clarity and speed of Linear, Stripe Dashboard, and Vercel Dashboard, Nexus Admin delivers dynamic telemetry, full CRUD management modules, global search, theme switching, CSV exports, and LocalStorage persistence backed by an async mock service layer.

## Visual Highlights & Interface Views

- **Executive Overview (`/`)**: Six KPI stat cards with period comparison deltas and inline SVG sparklines, Revenue Area Chart (Daily/Weekly/Monthly + prior-period comparison), Category Sales Bar Chart, Customer Acquisition vs Returning Line Chart, Traffic Sources Donut Chart, Order Status Breakdown, Recent Orders, Top Products, and a tabbed Activity Feed.
- **Advanced Analytics (`/analytics`)**: Interactive date-range-reactive cohort metrics, conversion & retention trend composition, channel attribution, and category revenue shares.
- **Management Modules (`/users`, `/products`, `/orders`, `/customers`, `/transactions`)**: Sortable, searchable, filterable, paginated `DataTable` views with bulk actions, confirmation dialogs, React Hook Form + Zod validation modals, Product & Customer Detail Drawers, Order Tracking Timelines, and RFC-4180 CSV export.
- **Operations & Workspace (`/reports`, `/messages`, `/notifications`, `/settings`, `/help`)**: Configurable report generator with print-friendly layout (`@media print`), interactive message inbox, notification center with live badge counts, persistent Light/Dark/System theme & security settings, and searchable FAQ + ticket submission.

*(Run `npm run dev` locally to explore light and dark theme views interactively.)*

## Features

- **Design System & Theme Engine**: CSS custom-property tokens (`src/styles/tokens.css`) supporting Light, Dark, and System Auto modes without initial-paint flicker.
- **Responsive Navigation**: Collapsible desktop icon-rail sidebar with nested collapsible groups, mobile slide-over drawer, dynamic breadcrumbs, and keyboard-accessible controls.
- **Global Search (`⌘K` / `Ctrl+K`)**: Live cross-entity search across Users, Products, Orders, and Transactions with highlighted matches, arrow-key navigation, and direct route linking.
- **Realistic Mock Data & Async Service Layer**: 54 users, 44 products, 68 orders, 62 transactions, 24 notifications, and multi-turn conversations persisted to versioned `localStorage` keys (`src/utils/storage.js`) and cleanly decoupled via `src/services/`.
- **Offline-Safe Crisp Visuals**: Deterministic SVG data-URI avatars and category product thumbnails (`src/assets/visuals.js`) ensuring zero broken images.

## Technology Stack

- **Core**: React 19, Vite 8, JavaScript (ES6+)
- **Styling & Motion**: Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion, Lucide React
- **State & Routing**: Redux Toolkit, React Redux, React Router DOM v7
- **Forms & Validation**: React Hook Form, Zod, `@hookform/resolvers`
- **Data Visualization & Dates**: Recharts v3, `date-fns`
- **Testing**: Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`

## Project Folder Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   └── visuals.js
│   ├── components/
│   │   ├── charts/
│   │   │   ├── ChartCard.jsx
│   │   │   ├── ConversionRetentionChart.jsx
│   │   │   ├── CustomerChart.jsx
│   │   │   ├── OrderStatusChart.jsx
│   │   │   ├── RevenueChart.jsx
│   │   │   ├── SalesChart.jsx
│   │   │   └── TrafficChart.jsx
│   │   ├── common/
│   │   │   ├── Avatar.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── DataTable.jsx
│   │   │   ├── DateRangePicker.jsx
│   │   │   ├── Drawer.jsx
│   │   │   ├── Dropdown.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── LoadingSkeleton.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── SearchInput.jsx
│   │   │   ├── Select.jsx
│   │   │   ├── ToastContainer.jsx
│   │   │   └── Tooltip.jsx
│   │   ├── dashboard/
│   │   │   ├── ActivityFeed.jsx
│   │   │   ├── RecentOrders.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── TopProducts.jsx
│   │   ├── forms/
│   │   │   ├── ProductForm.jsx
│   │   │   └── UserForm.jsx
│   │   ├── layout/
│   │   │   ├── Breadcrumbs.jsx
│   │   │   ├── GlobalSearch.jsx
│   │   │   ├── MainLayout.jsx
│   │   │   ├── PageHeader.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── TopNavbar.jsx
│   │   └── tables/
│   │       ├── OrderTable.jsx
│   │       ├── ProductTable.jsx
│   │       ├── TransactionTable.jsx
│   │       └── UserTable.jsx
│   ├── data/
│   │   ├── mockAnalytics.js
│   │   ├── mockMessages.js
│   │   ├── mockNotifications.js
│   │   ├── mockOrders.js
│   │   ├── mockProducts.js
│   │   ├── mockTransactions.js
│   │   └── mockUsers.js
│   ├── hooks/
│   │   └── useAppHooks.js
│   ├── pages/
│   │   ├── Analytics/AnalyticsPage.jsx
│   │   ├── Customers/CustomersPage.jsx
│   │   ├── Dashboard/DashboardPage.jsx
│   │   ├── Help/HelpPage.jsx
│   │   ├── Messages/MessagesPage.jsx
│   │   ├── Notifications/NotificationsPage.jsx
│   │   ├── Orders/OrdersPage.jsx
│   │   ├── Products/ProductsPage.jsx
│   │   ├── Reports/ReportsPage.jsx
│   │   ├── Settings/SettingsPage.jsx
│   │   ├── Transactions/TransactionsPage.jsx
│   │   └── Users/UsersPage.jsx
│   ├── services/
│   │   ├── analyticsService.js
│   │   ├── apiClient.js
│   │   ├── communicationService.js
│   │   ├── ordersService.js
│   │   ├── productsService.js
│   │   ├── transactionsService.js
│   │   └── usersService.js
│   ├── store/
│   │   ├── index.js
│   │   └── slices/
│   │       ├── messagesSlice.js
│   │       ├── notificationsSlice.js
│   │       ├── ordersSlice.js
│   │       ├── productsSlice.js
│   │       ├── transactionsSlice.js
│   │       ├── uiSlice.js
│   │       └── usersSlice.js
│   ├── styles/
│   │   ├── index.css
│   │   └── tokens.css
│   ├── test/
│   │   ├── qaExhaustive.test.jsx
│   │   ├── setupTests.js
│   │   ├── storeAndCrud.test.js
│   │   ├── uiComponents.test.jsx
│   │   └── utilsAndAnalytics.test.js
│   ├── utils/
│   │   ├── csvExport.js
│   │   ├── formatters.js
│   │   └── storage.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

## Installation & Running Locally

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Optional environment configuration**

   Copy `.env.example` to `.env.local` if connecting an external API later:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Default | Purpose |
   | --- | --- | --- |
   | `VITE_APP_NAME` | `Nexus Admin` | Application display name |
   | `VITE_APP_ENV` | `development` | Runtime environment label |
   | `VITE_API_BASE_URL` | `https://api.example.com/v1` | Base endpoint for future REST API adapter |
   | `VITE_ENABLE_MOCK_API` | `true` | Enables frontend mock async service layer |

3. **Start development server**

   ```bash
   npm run dev
   ```

   Open `http://127.0.0.1:5173/` (or `http://localhost:5173/`) in your browser.

## Testing & Production Build

Run the Vitest unit and integration suite:

```bash
npm test
```

Create an optimized production bundle in `dist/`:

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

## Vercel Deployment Guide

`vercel.json` is pre-configured with Vite build settings and SPA fallback rewrites (`/(.*) -> /index.html`) so deep links (e.g., `/users`, `/orders`, `/analytics`) resolve cleanly on page refresh.

### Option A: Deploy via GitHub + Vercel Dashboard

1. Push this repository to GitHub (`git init`, `git add .`, `git commit -m "feat: initial Nexus Admin Dashboard"`, push to `main`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the detected **Vite** framework preset (`npm run build`, output directory `dist`).
4. Add any optional `VITE_*` variables from `.env.example` in Vercel Project Settings (never store server secrets in `VITE_*` variables).
5. Click **Deploy**.

### Option B: Deploy via Vercel CLI

```bash
npm install -g vercel
vercel
vercel --prod
```

## Future Improvements

- Replace mock service modules in `src/services/` with authenticated REST or GraphQL API calls and server-side pagination.
- Add role-based access control (RBAC) enforcement backed by OAuth / JWT sessions.
- Stream real-time order and payment webhooks via WebSockets or Server-Sent Events.
- Add end-to-end Playwright specs against a live headless browser in CI.
