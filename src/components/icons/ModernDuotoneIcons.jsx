import React from 'react';
import {
  Activity,
  BadgePercent,
  BarChart3,
  Building2,
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  FileHeart,
  Gauge,
  ShieldCheck,
  Stethoscope,
  TrendingDown,
  UserPlus,
  UserRoundCheck,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';

const PALETTES = {
  blue: { primary: '#2563EB', secondary: '#60A5FA', soft: '#DBEAFE' },
  lavender: { primary: '#7C3AED', secondary: '#A78BFA', soft: '#EDE9FE' },
  mint: { primary: '#059669', secondary: '#34D399', soft: '#D1FAE5' },
  peach: { primary: '#D97706', secondary: '#FBBF24', soft: '#FEF3C7' },
  rose: { primary: '#DC2626', secondary: '#FB7185', soft: '#FFE4E6' },
};

const p = (variant) => PALETTES[variant] || PALETTES.blue;

function DuotoneUsers({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="15.5" cy="8.5" r="3" fill={c.secondary} fillOpacity="0.65" />
      <path d="M13 18.5C13 15.8 15 14 17.5 14C20 14 21.5 15.8 21.5 18.5V19.5H13V18.5Z" fill={c.secondary} fillOpacity="0.6" />
      <circle cx="9.5" cy="8" r="3.6" fill={c.primary} />
      <path d="M3 19C3 15.6863 5.68629 13 9 13H10C13.3137 13 16 15.6863 16 19V20H3V19Z" fill={c.primary} />
    </svg>
  );
}

function DuotoneUserPlus({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="9.5" cy="8" r="3.6" fill={c.primary} />
      <path d="M3 19C3 15.6863 5.68629 13 9 13H10C13.3137 13 16 15.6863 16 19V20H3V19Z" fill={c.primary} />
      <circle cx="18" cy="10" r="3.8" fill={c.secondary} />
      <path d="M18 8.3V11.7M16.3 10H19.7" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function DuotoneUserCheck({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="9.5" cy="8" r="3.6" fill={c.primary} />
      <path d="M3 19C3 15.6863 5.68629 13 9 13H10C13.3137 13 16 15.6863 16 19V20H3V19Z" fill={c.primary} />
      <circle cx="18" cy="10.5" r="3.8" fill={c.secondary} />
      <path d="M16.4 10.5L17.5 11.6L19.7 9.4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DuotoneCalendar({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="18" height="16" rx="4" fill={c.soft} />
      <path d="M3 9C3 6.79086 4.79086 5 7 5H17C19.2091 5 21 6.79086 21 9V10.5H3V9Z" fill={c.primary} />
      <rect x="7" y="2.8" width="2.2" height="4" rx="1.1" fill={c.primary} />
      <rect x="14.8" y="2.8" width="2.2" height="4" rx="1.1" fill={c.primary} />
      <rect x="6.5" y="13" width="3" height="2.6" rx="0.8" fill={c.secondary} />
      <rect x="10.8" y="13" width="3" height="2.6" rx="0.8" fill={c.primary} />
      <rect x="15" y="13" width="3" height="2.6" rx="0.8" fill={c.secondary} />
      <rect x="6.5" y="16.8" width="3" height="2.4" rx="0.8" fill={c.primary} />
      <rect x="10.8" y="16.8" width="3" height="2.4" rx="0.8" fill={c.secondary} />
    </svg>
  );
}

function DuotoneCalendarCheck({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="17" height="15.5" rx="4" fill={c.soft} />
      <path d="M3 9C3 6.79086 4.79086 5 7 5H16C18.2091 5 20 6.79086 20 9V10.5H3V9Z" fill={c.primary} />
      <rect x="7" y="2.8" width="2" height="3.8" rx="1" fill={c.primary} />
      <rect x="14" y="2.8" width="2" height="3.8" rx="1" fill={c.primary} />
      <circle cx="17.5" cy="17" r="4.5" fill={c.primary} stroke="white" strokeWidth="1.5" />
      <path d="M15.7 17L17 18.3L19.5 15.8" stroke="white" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DuotoneWallet({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="5" width="16" height="10" rx="3" fill={c.secondary} fillOpacity="0.6" />
      <rect x="3" y="7" width="18" height="13" rx="3.5" fill={c.primary} />
      <rect x="14" y="11.5" width="7" height="4.5" rx="2" fill={c.soft} />
      <circle cx="16.8" cy="13.75" r="1.1" fill={c.primary} />
    </svg>
  );
}

function DuotoneClock({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9.5" fill={c.secondary} fillOpacity="0.35" />
      <circle cx="12" cy="12" r="7.5" fill={c.primary} />
      <path d="M12 8V12.2L14.8 14" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DuotoneCheckCircle({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9.5" fill={c.secondary} fillOpacity="0.35" />
      <circle cx="12" cy="12" r="7.5" fill={c.primary} />
      <path d="M8.8 12.2L11 14.4L15.4 9.8" stroke="white" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DuotoneXCircle({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9.5" fill={c.secondary} fillOpacity="0.3" />
      <circle cx="12" cy="12" r="7.5" fill={c.primary} />
      <path d="M9.5 9.5L14.5 14.5M14.5 9.5L9.5 14.5" stroke="white" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

function DuotoneStethoscope({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M6 4V9.5C6 12.8137 8.68629 15.5 12 15.5C15.3137 15.5 18 12.8137 18 9.5V4" stroke={c.primary} strokeWidth="2.3" strokeLinecap="round" />
      <path d="M12 15.5V17C12 19.2091 13.7909 21 16 21C18.2091 21 20 19.2091 20 17V14" stroke={c.secondary} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="12.5" r="2.6" fill={c.primary} />
      <circle cx="20" cy="12.5" r="1" fill="white" />
      <circle cx="6" cy="4" r="1.4" fill={c.primary} />
      <circle cx="18" cy="4" r="1.4" fill={c.primary} />
    </svg>
  );
}

function DuotoneBadgePercent({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 2.5L14.7 4.4L18 4.4L19 7.6L21.5 9.7L20.6 12.9L21.5 16.1L19 18.2L18 21.4L14.7 21.4L12 23.3L9.3 21.4L6 21.4L5 18.2L2.5 16.1L3.4 12.9L2.5 9.7L5 7.6L6 4.4L9.3 4.4L12 2.5Z" fill={c.primary} transform="scale(0.88) translate(1.6, 0.8)" />
      <path d="M9.5 14.5L14.5 9.5" stroke="white" strokeWidth="2" strokeLinecap="round" />
      <circle cx="9.6" cy="9.6" r="1.3" fill="white" />
      <circle cx="14.4" cy="14.4" r="1.3" fill="white" />
    </svg>
  );
}

function DuotoneShieldCheck({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M12 2.5L4.5 5.6V11.4C4.5 16.2 7.7 20.5 12 21.8C16.3 20.5 19.5 16.2 19.5 11.4V5.6L12 2.5Z" fill={c.primary} />
      <path d="M12 2.5V21.8C16.3 20.5 19.5 16.2 19.5 11.4V5.6L12 2.5Z" fill={c.secondary} fillOpacity="0.45" />
      <path d="M9 12.2L11.1 14.3L15.3 9.9" stroke="white" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DuotoneFileHeart({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path d="M6 3.5C6 2.67157 6.67157 2 7.5 2H14.5L19 6.5V19.5C19 20.3284 18.3284 21 17.5 21H7.5C6.67157 21 6 20.3284 6 19.5V3.5Z" fill={c.soft} />
      <path d="M14.5 2V6.5H19L14.5 2Z" fill={c.secondary} />
      <path d="M12.5 17C12.5 17 8.5 14.4 8.5 11.8C8.5 10.4 9.6 9.5 10.8 9.5C11.6 9.5 12.2 10 12.5 10.6C12.8 10 13.4 9.5 14.2 9.5C15.4 9.5 16.5 10.4 16.5 11.8C16.5 14.4 12.5 17 12.5 17Z" fill={c.primary} />
    </svg>
  );
}

function DuotoneBuilding({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="4" width="11" height="17" rx="2.5" fill={c.primary} />
      <rect x="13" y="9" width="7" height="12" rx="2" fill={c.secondary} />
      <rect x="7" y="7.5" width="2.2" height="2.2" rx="0.6" fill="white" />
      <rect x="10.5" y="7.5" width="2.2" height="2.2" rx="0.6" fill="white" />
      <rect x="7" y="11.5" width="2.2" height="2.2" rx="0.6" fill="white" />
      <rect x="10.5" y="11.5" width="2.2" height="2.2" rx="0.6" fill="white" />
      <rect x="8.2" y="16.5" width="3" height="4.5" rx="0.8" fill={c.soft} />
      <rect x="15.4" y="12" width="2.2" height="2.2" rx="0.6" fill="white" />
      <rect x="15.4" y="15.5" width="2.2" height="2.2" rx="0.6" fill="white" />
    </svg>
  );
}

function DuotoneGauge({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" fill={c.soft} />
      <path d="M5.5 15.5A7.5 7.5 0 1 1 18.5 15.5" stroke={c.primary} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M12 13L16.2 8.8" stroke={c.primary} strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="13" r="2" fill={c.secondary} />
    </svg>
  );
}

function DuotoneBarChart({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="11" width="4" height="9" rx="1.5" fill={c.secondary} />
      <rect x="10" y="5" width="4" height="15" rx="1.5" fill={c.primary} />
      <rect x="16.5" y="8" width="4" height="12" rx="1.5" fill={c.secondary} fillOpacity="0.85" />
    </svg>
  );
}

function DuotoneActivity({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="4" width="18" height="16" rx="4.5" fill={c.soft} />
      <path d="M5.5 12.5H8.5L10.4 7.8L13.3 16.5L15.4 11L16.8 12.5H18.8" stroke={c.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DuotoneTrendingDown({ variant }) {
  const c = p(variant);
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <rect x="3" y="4" width="18" height="16" rx="4.5" fill={c.soft} />
      <path d="M6.5 9L10.5 13L13.5 10L17.5 14.5" stroke={c.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14.5 14.5H17.5V11.5" stroke={c.primary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ICON_MAP = new Map([
  [Users, DuotoneUsers],
  [UserPlus, DuotoneUserPlus],
  [UserRoundCheck, DuotoneUserCheck],
  [Calendar, DuotoneCalendar],
  [CalendarCheck2, DuotoneCalendarCheck],
  [Wallet, DuotoneWallet],
  [Clock, DuotoneClock],
  [CheckCircle2, DuotoneCheckCircle],
  [XCircle, DuotoneXCircle],
  [Stethoscope, DuotoneStethoscope],
  [BadgePercent, DuotoneBadgePercent],
  [ShieldCheck, DuotoneShieldCheck],
  [FileHeart, DuotoneFileHeart],
  [Building2, DuotoneBuilding],
  [Gauge, DuotoneGauge],
  [BarChart3, DuotoneBarChart],
  [Activity, DuotoneActivity],
  [TrendingDown, DuotoneTrendingDown],
]);

export function ModernKpiIcon({ icon: Icon, variant = 'blue' }) {
  const renderIcon = ICON_MAP.get(Icon);
  if (renderIcon) {
    return renderIcon({ variant });
  }
  const palette = p(variant);
  return Icon ? <Icon className="w-5 h-5" style={{ color: palette.primary }} /> : null;
}

/**
 * Ikon duotone metode pembayaran (QRIS, Transfer Bank, Tunai, Asuransi) untuk tabel Kasir.
 */
export function PaymentMethodBadge({ method }) {
  if (method === 'QRIS') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50/90 border border-blue-100 text-blue-800 font-semibold text-[11px]">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="1.5" y="1.5" width="5" height="5" rx="1.2" fill="#2563EB" />
          <rect x="9.5" y="1.5" width="5" height="5" rx="1.2" fill="#60A5FA" />
          <rect x="1.5" y="9.5" width="5" height="5" rx="1.2" fill="#60A5FA" />
          <rect x="9.5" y="9.5" width="2.2" height="2.2" rx="0.5" fill="#2563EB" />
          <rect x="12.3" y="12.3" width="2.2" height="2.2" rx="0.5" fill="#2563EB" />
        </svg>
        QRIS
      </span>
    );
  }
  if (method === 'Transfer Bank') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-violet-50/90 border border-violet-100 text-violet-800 font-semibold text-[11px]">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 1.5L14.5 5H1.5L8 1.5Z" fill="#7C3AED" />
          <rect x="2.5" y="6" width="2" height="5.5" rx="0.5" fill="#A78BFA" />
          <rect x="7" y="6" width="2" height="5.5" rx="0.5" fill="#7C3AED" />
          <rect x="11.5" y="6" width="2" height="5.5" rx="0.5" fill="#A78BFA" />
          <rect x="1.5" y="12.5" width="13" height="2" rx="0.8" fill="#7C3AED" />
        </svg>
        Transfer Bank
      </span>
    );
  }
  if (method === 'Asuransi') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50/90 border border-teal-100 text-teal-800 font-semibold text-[11px]">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M8 1.5L2.5 3.8V7.8C2.5 11.2 4.9 14.1 8 15C11.1 14.1 13.5 11.2 13.5 7.8V3.8L8 1.5Z" fill="#0D9488" />
          <path d="M6.2 8.2L7.5 9.5L10.2 6.6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Asuransi
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50/90 border border-emerald-100 text-emerald-800 font-semibold text-[11px]">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="1.5" y="3.5" width="13" height="9" rx="2" fill="#059669" />
        <circle cx="8" cy="8" r="2" fill="#D1FAE5" />
      </svg>
      Tunai
    </span>
  );
}
