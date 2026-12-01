import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppShell } from './components/AppShell';
import { SupabaseSetupModal } from './components/SupabaseSetupModal';
import { ThemeProvider } from './context/ThemeProvider';
import { ROLES } from './config/roles';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { BillingPage } from './pages/BillingPage';
import { DashboardPage } from './pages/DashboardPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { LoginPage } from './pages/LoginPage';
import { PatientsPage } from './pages/PatientsPage';
import { ReportsPage } from './pages/ReportsPage';
import { RoomsPage } from './pages/RoomsPage';
import { TreatmentsPage } from './pages/TreatmentsPage';
import { clinicService } from './services/clinicService';

const INITIAL_DATA = {
  patients: [],
  doctors: [],
  rooms: [],
  treatments: [],
  appointments: [],
  transactions: [],
  activityLogs: [],
  source: 'offline',
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeRole, setActiveRole] = useState('admin');
  const [activePage, setActivePage] = useState('dashboard');

  const [clinicData, setClinicData] = useState(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const loadClinicData = useCallback(async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const result = await clinicService.fetchAllClinicData();
      setClinicData(result);
    } catch (err) {
      notify(
        err.message || 'Gagal terhubung ke Supabase. Pastikan skema SQL sudah dijalankan.',
        'error'
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    clinicService
      .fetchAllClinicData()
      .then((result) => {
        if (active) setClinicData(result);
      })
      .catch((err) => {
        if (active) {
          notify(
            err.message || 'Gagal terhubung ke Supabase. Pastikan skema SQL sudah dijalankan.',
            'error'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const unsubscribe = clinicService.subscribeToClinicChanges(() => {
      loadClinicData(true);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [loadClinicData, notify]);

  const handleLogin = (roleId) => {
    const validRole = ROLES[roleId] ? roleId : 'admin';
    setActiveRole(validRole);
    setActivePage('dashboard');
    setIsLoggedIn(true);
    notify(`Selamat datang, ${ROLES[validRole].userName} (${ROLES[validRole].label}).`);
  };

  const handleSwitchRole = (nextRole) => {
    const roleObj = ROLES[nextRole];
    if (!roleObj) return;
    setActiveRole(nextRole);
    if (!roleObj.allowedPages.includes(activePage)) {
      setActivePage('dashboard');
    }
    notify(`Beralih peran ke ${roleObj.label} (${roleObj.userName}).`);
  };

  const handleNavigate = (pageId) => {
    const roleObj = ROLES[activeRole] || ROLES.admin;
    if (!roleObj.allowedPages.includes(pageId)) {
      notify('Akses halaman dibatasi untuk peran Anda.', 'error');
      return;
    }
    setActivePage(pageId);
  };

  const handleResetDemo = async () => {
    try {
      setResettingDemo(true);
      await clinicService.resetAndReseedDemoData();
      await loadClinicData();
      notify('Data demo CareFlow Medical berhasil dipulihkan.');
    } catch (err) {
      notify(err.message || 'Gagal mereset data demo', 'error');
    } finally {
      setResettingDemo(false);
    }
  };

  const renderPage = () => {
    const commonProps = {
      data: clinicData,
      loading,
      activeRole,
      onRefresh: () => loadClinicData(true),
      onNavigate: handleNavigate,
      notify,
    };

    switch (activePage) {
      case 'dashboard':
        return <DashboardPage {...commonProps} />;
      case 'appointments':
        return <AppointmentsPage {...commonProps} />;
      case 'treatments':
        return <TreatmentsPage {...commonProps} />;
      case 'patients':
        return <PatientsPage {...commonProps} />;
      case 'doctors':
        return <DoctorsPage {...commonProps} />;
      case 'rooms':
        return <RoomsPage {...commonProps} />;
      case 'billing':
        return <BillingPage {...commonProps} />;
      case 'reports':
        return <ReportsPage {...commonProps} />;
      default:
        return <DashboardPage {...commonProps} />;
    }
  };

  return (
    <ThemeProvider>
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <AppShell
          activePage={activePage}
          onNavigate={handleNavigate}
          activeRole={activeRole}
          onSwitchRole={handleSwitchRole}
          onLogout={() => {
            setIsLoggedIn(false);
            notify('Anda telah keluar dari sesi CareFlow Medical.');
          }}
          onResetDemo={handleResetDemo}
          resettingDemo={resettingDemo}
          onOpenSetupModal={() => setSetupModalOpen(true)}
          clinicData={clinicData}
        >
          {renderPage()}
        </AppShell>
      )}

      <SupabaseSetupModal
        open={setupModalOpen}
        onClose={() => setSetupModalOpen(false)}
      />

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${
                toast.type === 'error'
                  ? 'bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-200'
                  : 'bg-white dark:bg-[#111C2E] border-[#EEF2F6] dark:border-slate-800 text-slate-800 dark:text-slate-100'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              )}
              <span className="flex-1 leading-relaxed">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ThemeProvider>
  );
}
