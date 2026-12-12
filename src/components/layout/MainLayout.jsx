import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNavbar } from './TopNavbar';
import { ToastContainer } from '../common/ToastContainer';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { PageSkeleton } from '../common/LoadingSkeleton';
import { useThemeEffect } from '../../hooks/useAppHooks';

export function MainLayout() {
  useThemeEffect();

  return (
    <div className="flex min-h-screen w-full bg-bg-canvas text-text-primary">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar />
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto w-full max-w-[1440px]">
            <ErrorBoundary>
              <Suspense fallback={<PageSkeleton />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
