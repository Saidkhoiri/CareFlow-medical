import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SpotlightCard, CountUp } from '../reactbits/Animations';
import { ModernKpiIcon } from '../icons/ModernDuotoneIcons';

const PASTEL_VARIANTS = {
  blue: {
    bg: 'bg-[#EEF6FF]',
    border: 'border-blue-100/80',
    accent: 'text-[#2563EB]',
    spotlight: 'rgba(37, 99, 235, 0.14)',
  },
  lavender: {
    bg: 'bg-[#F3EFFE]',
    border: 'border-violet-100/80',
    accent: 'text-[#7C3AED]',
    spotlight: 'rgba(124, 58, 237, 0.14)',
  },
  mint: {
    bg: 'bg-[#E8F8F0]',
    border: 'border-emerald-100/80',
    accent: 'text-[#059669]',
    spotlight: 'rgba(5, 150, 105, 0.14)',
  },
  peach: {
    bg: 'bg-[#FFF4E5]',
    border: 'border-amber-100/80',
    accent: 'text-[#D97706]',
    spotlight: 'rgba(217, 119, 6, 0.14)',
  },
  rose: {
    bg: 'bg-[#FDECEC]',
    border: 'border-rose-100/80',
    accent: 'text-[#DC2626]',
    spotlight: 'rgba(220, 38, 38, 0.14)',
  },
};

export function KpiCard({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  subtitle,
  trend,
  trendUp = true,
  icon: Icon,
  variant = 'blue',
  loading = false,
}) {
  const palette = PASTEL_VARIANTS[variant] || PASTEL_VARIANTS.blue;

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#EEF2F6] dark:border-slate-800 bg-white dark:bg-[#111C2E] p-5 animate-pulse">
        <div className="flex items-start justify-between">
          <div className="space-y-2.5 flex-1">
            <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-7 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-3 w-28 bg-slate-100 dark:bg-slate-800 rounded" />
          </div>
          <div className="w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  return (
    <SpotlightCard
      spotlightColor={palette.spotlight}
      className={`rounded-2xl border ${palette.border} ${palette.bg} p-5 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)]`}
    >
      {variant === 'blue' && (
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-10 opacity-45"
          viewBox="0 0 240 42"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 34 C35 28, 52 16, 86 24 C118 31, 144 12, 180 20 C205 26, 224 14, 240 18 L240 42 L0 42 Z"
            fill="#93C5FD"
            fillOpacity="0.35"
          />
          <path
            d="M0 34 C35 28, 52 16, 86 24 C118 31, 144 12, 180 20 C205 26, 224 14, 240 18"
            stroke="#3B82F6"
            strokeOpacity="0.45"
            strokeWidth="1.6"
          />
        </svg>
      )}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[11px] font-bold uppercase tracking-wider ${palette.accent}`}>
            {label}
          </p>
          <div className="mt-2 text-2xl sm:text-[26px] font-extrabold text-slate-900 tracking-tight truncate">
            <CountUp
              value={value}
              prefix={prefix}
              suffix={suffix}
              decimals={decimals}
            />
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            {trend && (
              <span
                className={`font-semibold ${
                  trendUp ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {trendUp ? '↑' : '↓'} {trend}
              </span>
            )}
            {subtitle && <span className="text-slate-500 truncate">{subtitle}</span>}
          </div>
        </div>
        {Icon && (
          <div className="w-12 h-12 rounded-full bg-white dark:bg-slate-900/90 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.12)] ring-4 ring-white/60 dark:ring-slate-800/70 flex items-center justify-center shrink-0">
            <ModernKpiIcon icon={Icon} variant={variant} />
          </div>
        )}
      </div>
    </SpotlightCard>
  );
}

const BADGE_STYLE_MAP = {
  Terkonfirmasi: 'bg-blue-50 text-blue-700 border-blue-200/70',
  Terverifikasi: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Lunas: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Selesai: 'bg-teal-50 text-teal-700 border-teal-200/70',
  Tersedia: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Aktif: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  Promo: 'bg-violet-50 text-violet-700 border-violet-200/70',
  'Sedang Praktik': 'bg-blue-50 text-blue-700 border-blue-200/70',
  Digunakan: 'bg-blue-50 text-blue-700 border-blue-200/70',
  'Pasien Baru': 'bg-sky-50 text-sky-700 border-sky-200/70',
  Menunggu: 'bg-amber-50 text-amber-700 border-amber-200/70',
  'Butuh Review': 'bg-amber-50 text-amber-700 border-amber-200/70',
  Pemeliharaan: 'bg-amber-50 text-amber-700 border-amber-200/70',
  Dibatalkan: 'bg-rose-50 text-rose-700 border-rose-200/70',
  Gagal: 'bg-rose-50 text-rose-700 border-rose-200/70',
  Offline: 'bg-slate-100 text-slate-600 border-slate-200',
  Arsip: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatusBadge({ status }) {
  const cls = BADGE_STYLE_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}

export function PatientAvatar({ name = 'Pasien', size = 'md' }) {
  const initials = String(name)
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join('');

  const sizeClass =
    size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-11 h-11 text-sm' : 'w-9 h-9 text-xs';

  const colors = [
    'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
    'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300',
    'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  ];
  const colorIdx = name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % colors.length;

  return (
    <div
      className={`${sizeClass} ${colors[colorIdx]} rounded-full font-bold flex items-center justify-center shrink-0`}
    >
      {initials || 'CF'}
    </div>
  );
}

export function ModalDialog({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/35 dark:bg-slate-950/70 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2 }}
            className={`relative z-10 w-full ${maxWidth} bg-white dark:bg-[#111C2E] rounded-2xl border border-[#EEF2F6] dark:border-slate-800 shadow-2xl overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#EEF2F6]">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function FilterTabBar({ tabs, activeTab, onChange, layoutId = 'filter-pill' }) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/75 border border-slate-200/60 dark:border-slate-700/70">
      {tabs.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onChange(tab)}
            className={`relative px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              isActive
                ? 'text-blue-700 dark:text-blue-300'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 bg-white dark:bg-slate-900 rounded-lg shadow-xs border border-blue-100 dark:border-blue-500/30"
              />
            )}
            <span className="relative z-10">{tab}</span>
          </button>
        );
      })}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 py-4 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 w-full bg-slate-100/80 dark:bg-slate-800/70 rounded-xl" />
      ))}
    </div>
  );
}

export function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  title = 'Konfirmasi Hapus Data',
  itemName = '',
  description = 'Data yang dihapus tidak dapat dikembalikan.',
  loading = false,
  confirmLabel = 'Ya, Hapus',
}) {
  return (
    <ModalDialog
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      subtitle="Tindakan permanen — pastikan data sudah benar"
      maxWidth="max-w-md"
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FDECEC]/80 border border-rose-200/70">
          <div className="w-9 h-9 rounded-xl bg-white border border-rose-200 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 leading-snug">
              Hapus {itemName ? <span className="text-rose-700">&ldquo;{itemName}&rdquo;</span> : 'data ini'}?
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm shadow-rose-500/20 transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'Menghapus...' : confirmLabel}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
