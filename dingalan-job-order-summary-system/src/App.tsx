import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar, NavModule } from './components/Sidebar';
import { LoginModal } from './components/LoginModal';
import { DashboardView } from './components/Dashboard/DashboardView';
import { RegisterView } from './components/Register/RegisterView';
import { RenewalView } from './components/Renewal/RenewalView';
import { SettingsView } from './components/Settings/SettingsView';
import { ActivityLogView } from './components/ActivityLog/ActivityLogView';
import {
  getUserSession,
  setUserSession,
  getJobOrders,
  getSemesters,
  getActiveSemester,
  STORAGE_EVENT
} from './utils/storage';
import { JobOrder, Semester, UserSession } from './types';

export default function App() {
  const [userSession, setSession] = useState<UserSession | null>(getUserSession());
  const [activeModule, setActiveModule] = useState<NavModule>('dashboard');

  const [jobOrders, setJobOrders] = useState<JobOrder[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [activeSemester, setActiveSemester] = useState<Semester | undefined>(undefined);

  // Load state from local storage
  const refreshData = useCallback(() => {
    const orders = getJobOrders();
    const sems = getSemesters();
    const activeSem = getActiveSemester();

    setJobOrders(orders);
    setSemesters(sems);
    setActiveSemester(activeSem);
  }, []);

  useEffect(() => {
    refreshData();

    // Storage update listener for instant synchronization
    const handleStorageChange = () => {
      refreshData();
      setSession(getUserSession());
    };

    window.addEventListener(STORAGE_EVENT, handleStorageChange);
    return () => window.removeEventListener(STORAGE_EVENT, handleStorageChange);
  }, [refreshData]);

  // Handle Logout
  const handleLogout = () => {
    setUserSession(null);
    setSession(null);
  };

  // Keyboard shortcut Ctrl+K to jump to search on dashboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveModule('dashboard');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Calculate badge counts for sidebar
  const counts = {
    totalActive: jobOrders.filter(j => j.status === 'Active').length,
    pendingRenewal: jobOrders.filter(j => j.contractType === 'Renewal').length,
    totalSemesters: semesters.length
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white flex flex-col">
      {/* System Navbar */}
      <Navbar
        userSession={userSession}
        activeSemester={activeSemester}
        onLogout={handleLogout}
        onQuickSearchClick={() => setActiveModule('dashboard')}
      />

      {/* Main App Layout */}
      {!userSession ? (
        <LoginModal onLoginSuccess={(session) => setSession(session)} />
      ) : (
        <div className="flex-1 flex flex-col md:flex-row">
          {/* Navigation Sidebar */}
          <Sidebar
            activeModule={activeModule}
            onSelectModule={(mod) => setActiveModule(mod)}
            counts={counts}
          />

          {/* Module Content View */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
            {activeModule === 'dashboard' && (
              <DashboardView
                jobOrders={jobOrders}
                semesters={semesters}
                activeSemester={activeSemester}
                onNavigateRegister={() => setActiveModule('register')}
                onRefreshData={refreshData}
              />
            )}

            {activeModule === 'register' && (
              <RegisterView
                onSuccess={() => {
                  refreshData();
                  setActiveModule('dashboard');
                }}
                onNavigateSettings={() => setActiveModule('settings')}
              />
            )}

            {activeModule === 'renewal' && (
              <RenewalView
                jobOrders={jobOrders}
                semesters={semesters}
                onRefreshData={refreshData}
                onNavigateSettings={() => setActiveModule('settings')}
              />
            )}

            {activeModule === 'settings' && (
              <SettingsView
                semesters={semesters}
                onRefreshData={refreshData}
              />
            )}

            {activeModule === 'activity_log' && (
              <ActivityLogView />
            )}
          </main>
        </div>
      )}
    </div>
  );
}
