/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuthView } from './components/AuthView';
import { DashboardShell } from './components/DashboardShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './components/HomePage';
import { AppProvider, useApp } from './context/AppContext';

function AppRouter() {
  const { activeView, authReady, firebaseUser, toast } = useApp();

  const renderContent = () => {
    if (activeView === 'home') {
      return <HomePage />;
    }
    if (activeView === 'auth') {
      return firebaseUser ? <DashboardShell /> : <AuthView />;
    }
    if (!authReady) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] flex items-center justify-center">
          <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
            Loading AIRTIMEFLIP...
          </div>
        </div>
      );
    }
    if (!firebaseUser) {
      return <AuthView />;
    }
    return <DashboardShell />;
  };

  return (
    <>
      {renderContent()}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-lg border text-sm font-medium shadow-lg transition-all ${
            toast.type === 'error'
              ? 'bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
