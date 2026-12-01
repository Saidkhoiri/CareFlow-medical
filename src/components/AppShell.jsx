import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BrandLogo } from './BrandLogo';
import { SidebarClinicIllustration } from './ClinicIllustrations';
import { ShinyText } from './reactbits/Animations';
import { ThemeSwitch } from './reactbits/ThemeSwitch';
import { NAV_ITEMS, ROLE_LIST, ROLES } from '../config/roles';
import { isSupabaseConfigured } from '../lib/supabase';
import { formatWaktuRelatif } from '../utils/formatters';

function SidebarContent({
  mobile = false,
  sidebarCollapsed,
  visibleNavItems,
  activePage,
  onNavigate,
  onCloseMobile,
}) {
  return (
    <div className="flex flex-col h-full bg-white border-r border-[#EEF2F6] select-none">
      <div className="h-[70px] px-5 flex items-center justify-between border-b border-[#EEF2F6]/70 shrink-0">
        <BrandLogo compact={!mobile && sidebarCollapsed} />
        {mobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                if (mobile) onCloseMobile();
              }}
              title={!mobile && sidebarCollapsed ? item.label : undefined}
              className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'text-blue-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={mobile ? 'nav-pill-mobile' : 'nav-pill-desktop'}
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#EEF6FF] to-[#F3EFFE] dark:from-blue-500/20 dark:to-violet-500/20 border border-blue-100/80 dark:border-blue-400/25 shadow-xs"
                />
              )}
              <Icon
                className={`relative z-10 w-[18px] h-[18px] shrink-0 ${
                  isActive ? 'text-blue-600' : 'text-slate-400'
                }`}
              />
              {(mobile || !sidebarCollapsed) && (
                <span className="relative z-10 truncate">{item.label}</span>
              )}
            </button>
          );
        })}
      </nav>

      {(mobile || !sidebarCollapsed) && (
        <div className="shrink-0 mt-auto">
          <SidebarClinicIllustration />
        </div>
      )}
    </div>
  );
}

export function AppShell({
  activePage,
  onNavigate,
  activeRole,
  onSwitchRole,
  onLogout,
  onResetDemo,
  resettingDemo,
  onOpenSetupModal,
  clinicData,
  children,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);

  const searchInputRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const roleConfig = ROLES[activeRole] || ROLES.admin;
  const visibleNavItems = useMemo(
    () => NAV_ITEMS.filter((item) => roleConfig.allowedPages.includes(item.id)),
    [roleConfig]
  );

  // Pintasan keyboard Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Hasil pencarian global langsung dari data klinik (Supabase / Offline)
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    clinicData.patients
      .filter(
        (p) =>
          p.full_name?.toLowerCase().includes(q) || p.rm_number?.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((p) => {
        results.push({
          id: `p-${p.id}`,
          type: 'Pasien',
          title: p.full_name,
          subtitle: `${p.rm_number} • ${p.phone}`,
          page: 'patients',
        });
      });

    clinicData.doctors
      .filter(
        (d) =>
          d.full_name?.toLowerCase().includes(q) || d.specialty?.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((d) => {
        results.push({
          id: `d-${d.id}`,
          type: 'Dokter',
          title: d.full_name,
          subtitle: `${d.specialty} • ${d.room_name}`,
          page: 'doctors',
        });
      });

    clinicData.appointments
      .filter(
        (a) =>
          a.booking_code?.toLowerCase().includes(q) ||
          a.patients?.full_name?.toLowerCase().includes(q)
      )
      .slice(0, 3)
      .forEach((a) => {
        results.push({
          id: `a-${a.id}`,
          type: 'Janji Temu',
          title: `${a.booking_code} — ${a.patients?.full_name || 'Pasien'}`,
          subtitle: `${a.treatments?.name || 'Layanan'} • ${a.appointment_time}`,
          page: 'appointments',
        });
      });

    return results.filter((r) => roleConfig.allowedPages.includes(r.page));
  }, [searchQuery, clinicData, roleConfig]);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-800">
      {/* Sidebar Desktop */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 sticky top-0 h-screen ${
          sidebarCollapsed ? 'w-[78px]' : 'w-[260px]'
        }`}
      >
        <SidebarContent
          sidebarCollapsed={sidebarCollapsed}
          visibleNavItems={visibleNavItems}
          activePage={activePage}
          onNavigate={onNavigate}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
      </aside>

      {/* Drawer Sidebar Mobile/Tablet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 w-[260px] h-full"
            >
              <SidebarContent
                mobile
                sidebarCollapsed={sidebarCollapsed}
                visibleNavItems={visibleNavItems}
                activePage={activePage}
                onNavigate={onNavigate}
                onCloseMobile={() => setMobileMenuOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Area Konten Utama */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 h-[70px] bg-white/90 backdrop-blur-md border-b border-[#EEF2F6] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Mobile Drawer Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden lg:inline-flex p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Lipat atau perluas sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Command Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari pasien, dokter, janji temu..."
                className="w-full pl-9 pr-14 py-2 text-sm rounded-xl border border-[#EEF2F6] bg-slate-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
              />
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 rounded-md absolute right-2.5 top-1/2 -translate-y-1/2">
                ⌘K
              </kbd>

              {/* Dropdown hasil pencarian */}
              {searchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-[#EEF2F6] shadow-xl p-2 z-50">
                  {searchResults.length === 0 ? (
                    <div className="px-3 py-4 text-xs text-center text-slate-500">
                      Tidak ada hasil untuk &ldquo;{searchQuery}&rdquo;
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {searchResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onMouseDown={() => {
                            onNavigate(item.page);
                            setSearchQuery('');
                            setSearchFocused(false);
                          }}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-[#EEF6FF] text-left transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{item.subtitle}</p>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 shrink-0">
                            {item.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Kanan Header: Status Supabase, Theme Switch, Notifikasi, Profil & Peran */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Supabase Connection Pill */}
            {isSupabaseConfigured ? (
              <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <ShinyText>Supabase Terhubung</ShinyText>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenSetupModal}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-800 text-xs font-semibold transition-colors cursor-pointer"
                title="Klik untuk panduan konfigurasi Supabase"
              >
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="hidden sm:inline">Mode Offline (Setup DB)</span>
                <span className="sm:hidden">Setup DB</span>
              </button>
            )}

            {/* Toggle Dark / Light Mode (React Bits) */}
            <ThemeSwitch />

            {/* Lonceng Notifikasi */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setUnreadCount(0);
                }}
                className="relative p-2 rounded-xl border border-[#EEF2F6] bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
                aria-label="Notifikasi aktivitas"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#EEF2F6] shadow-xl overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 border-b border-[#EEF2F6] flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Notifikasi Klinik</span>
                      <span className="text-[11px] font-semibold text-blue-600">Real-time</span>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {(clinicData.activityLogs || []).slice(0, 6).map((log) => (
                        <div key={log.id} className="px-4 py-3 hover:bg-slate-50/70">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-slate-800 truncate">
                              {log.title}
                            </p>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {formatWaktuRelatif(log.created_at)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                            {log.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profil Pengguna & Role Switcher */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((p) => !p)}
                className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl border border-[#EEF2F6] bg-white hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <img
                  src={roleConfig.avatar}
                  alt={roleConfig.userName}
                  className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 object-cover"
                />
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-slate-900">{roleConfig.userName}</div>
                  <div className="text-[11px] text-slate-500">{roleConfig.title}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-[#EEF2F6] shadow-xl p-2 z-50"
                  >
                    <div className="px-3 py-2 border-b border-[#EEF2F6]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {roleConfig.userName}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${roleConfig.badgeClass}`}
                        >
                          {roleConfig.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{roleConfig.email}</p>
                    </div>

                    <div className="py-1.5">
                      <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Ganti Peran Pengguna
                      </p>
                      {ROLE_LIST.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            onSwitchRole(r.id);
                            setProfileOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                            r.id === activeRole
                              ? 'bg-[#EEF6FF] text-blue-700 font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <UserCheck className="w-3.5 h-3.5" />
                            {r.label}
                          </span>
                          <span className="text-[10px] text-slate-400">{r.userName.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>

                    <div className="pt-1.5 border-t border-[#EEF2F6] space-y-1">
                      <button
                        type="button"
                        disabled={resettingDemo}
                        onClick={() => {
                          onResetDemo();
                          setProfileOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${resettingDemo ? 'animate-spin' : ''}`} />
                        Reset Data Demo
                      </button>
                      {!isSupabaseConfigured && (
                        <button
                          type="button"
                          onClick={() => {
                            onOpenSetupModal();
                            setProfileOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-amber-700 hover:bg-amber-50 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Setup Database Supabase
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={onLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Keluar
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Konten Halaman */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1480px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
