import React from 'react';
import { useTheme } from '../context/themeContext';

/**
 * Ilustrasi vektor pastel lembut klinik modern di bagian bawah Sidebar.
 */
export function SidebarClinicIllustration() {
  const { isDark } = useTheme();

  return (
    <div className="relative w-full overflow-hidden select-none pointer-events-none pt-2">
      <svg
        viewBox="0 0 260 150"
        className="w-full h-auto block"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="sbSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#111C2E' : '#FFFFFF'} stopOpacity="0" />
            <stop offset="55%" stopColor={isDark ? '#0F172A' : '#EFF6FF'} stopOpacity="0.92" />
            <stop offset="100%" stopColor={isDark ? '#1E1B4B' : '#E0E7FF'} stopOpacity="1" />
          </linearGradient>
          <linearGradient id="sbHillBack" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#1E293B' : '#DBEAFE'} />
            <stop offset="100%" stopColor={isDark ? '#312E81' : '#E9D5FF'} />
          </linearGradient>
          <linearGradient id="sbHillFront" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#0F172A' : '#BFDBFE'} />
            <stop offset="100%" stopColor={isDark ? '#1E1B4B' : '#C7D2FE'} />
          </linearGradient>
        </defs>

        <rect width="260" height="150" fill="url(#sbSky)" />

        {isDark ? (
          <>
            {/* Bintang & Bulan Sabit untuk Mode Gelap */}
            <circle cx="42" cy="30" r="1.5" fill="#E0E7FF" fillOpacity="0.8" />
            <circle cx="76" cy="20" r="1.2" fill="#BAE6FD" fillOpacity="0.7" />
            <circle cx="176" cy="24" r="1.4" fill="#E0E7FF" fillOpacity="0.75" />
            <circle cx="220" cy="40" r="1.2" fill="#BAE6FD" fillOpacity="0.65" />
            <path
              d="M208 24 A9 9 0 1 0 218 35 A7 7 0 1 1 208 24 Z"
              fill="#FDE68A"
              fillOpacity="0.9"
            />
          </>
        ) : (
          <>
            {/* Awan lembut */}
            <ellipse cx="48" cy="36" rx="22" ry="8" fill="#FFFFFF" fillOpacity="0.85" />
            <ellipse cx="62" cy="33" rx="14" ry="7" fill="#FFFFFF" fillOpacity="0.85" />
            <ellipse cx="206" cy="28" rx="24" ry="8" fill="#FFFFFF" fillOpacity="0.85" />
            <ellipse cx="192" cy="26" rx="13" ry="6" fill="#FFFFFF" fillOpacity="0.85" />
          </>
        )}

        {/* Bukit lavender-biru */}
        <path
          d="M0 112 Q48 76 105 98 T215 88 L260 96 L260 150 L0 150 Z"
          fill="url(#sbHillBack)"
        />
        <path
          d="M0 126 Q70 98 145 118 T260 114 L260 150 L0 150 Z"
          fill="url(#sbHillFront)"
        />

        {/* Gedung Klinik Modern Pastel */}
        <rect
          x="82"
          y="66"
          width="96"
          height="58"
          rx="8"
          fill={isDark ? '#1E293B' : '#FFFFFF'}
          stroke={isDark ? '#3B82F6' : '#BFDBFE'}
          strokeOpacity={isDark ? 0.45 : 1}
          strokeWidth="1.5"
        />
        <rect
          x="108"
          y="54"
          width="44"
          height="14"
          rx="5"
          fill={isDark ? '#0F172A' : '#EFF6FF'}
          stroke={isDark ? '#60A5FA' : '#93C5FD'}
          strokeOpacity={isDark ? 0.5 : 1}
          strokeWidth="1.2"
        />
        {/* Palang Medis */}
        <rect x="127" y="57.5" width="6" height="7" rx="1" fill={isDark ? '#60A5FA' : '#2563EB'} />
        <rect x="124.5" y="59.5" width="11" height="3" rx="1" fill={isDark ? '#60A5FA' : '#2563EB'} />

        {/* Jendela Klinik */}
        <rect x="92" y="78" width="14" height="12" rx="3" fill={isDark ? '#38BDF8' : '#DBEAFE'} fillOpacity={isDark ? 0.35 : 1} />
        <rect x="112" y="78" width="14" height="12" rx="3" fill={isDark ? '#FDE68A' : '#DBEAFE'} fillOpacity={isDark ? 0.4 : 1} />
        <rect x="134" y="78" width="14" height="12" rx="3" fill={isDark ? '#38BDF8' : '#DBEAFE'} fillOpacity={isDark ? 0.35 : 1} />
        <rect x="154" y="78" width="14" height="12" rx="3" fill={isDark ? '#FDE68A' : '#DBEAFE'} fillOpacity={isDark ? 0.4 : 1} />

        <rect x="92" y="96" width="14" height="12" rx="3" fill={isDark ? '#38BDF8' : '#E0F2FE'} fillOpacity={isDark ? 0.3 : 1} />
        <rect x="154" y="96" width="14" height="12" rx="3" fill={isDark ? '#38BDF8' : '#E0F2FE'} fillOpacity={isDark ? 0.3 : 1} />
        {/* Pintu Kaca */}
        <rect x="118" y="96" width="24" height="28" rx="4" fill={isDark ? '#3B82F6' : '#93C5FD'} fillOpacity={isDark ? 0.45 : 0.65} />
        <line x1="130" y1="96" x2="130" y2="124" stroke={isDark ? '#93C5FD' : '#FFFFFF'} strokeWidth="1.5" />

        {/* Pohon Pastel */}
        <circle cx="44" cy="108" r="14" fill={isDark ? '#0D9488' : '#99F6E4'} fillOpacity={isDark ? 0.7 : 1} />
        <circle cx="34" cy="114" r="10" fill={isDark ? '#14B8A6' : '#5EEAD4'} fillOpacity={isDark ? 0.55 : 0.7} />
        <rect x="42" y="118" width="4" height="14" rx="2" fill="#64748B" fillOpacity="0.45" />

        <circle cx="212" cy="106" r="15" fill={isDark ? '#059669' : '#A7F3D0'} fillOpacity={isDark ? 0.7 : 1} />
        <circle cx="224" cy="113" r="10" fill={isDark ? '#10B981' : '#6EE7B7'} fillOpacity={isDark ? 0.55 : 0.75} />
        <rect x="210" y="118" width="4" height="14" rx="2" fill="#64748B" fillOpacity="0.45" />

        {/* Jalan klinik */}
        <path d="M118 124 Q124 138 112 150 L148 150 Q138 138 142 124 Z" fill={isDark ? '#1E293B' : '#EFF6FF'} />
      </svg>
    </div>
  );
}

/**
 * Ilustrasi utama halaman Login (Split-Screen kiri).
 */
export function LoginHeroIllustration() {
  return (
    <svg
      viewBox="0 0 640 520"
      className="w-full max-w-[560px] h-auto select-none drop-shadow-sm"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="lgMountain1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DBEAFE" />
          <stop offset="100%" stopColor="#DDD6FE" />
        </linearGradient>
        <linearGradient id="lgMountain2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#BFDBFE" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        <linearGradient id="lgGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#CCFBF1" />
        </linearGradient>
      </defs>

      {/* Awan */}
      <g opacity="0.9">
        <ellipse cx="130" cy="102" rx="48" ry="16" fill="#FFFFFF" />
        <ellipse cx="160" cy="94" rx="30" ry="14" fill="#FFFFFF" />
        <ellipse cx="486" cy="86" rx="54" ry="17" fill="#FFFFFF" />
        <ellipse cx="452" cy="80" rx="32" ry="13" fill="#FFFFFF" />
      </g>

      {/* Pegunungan Pastel */}
      <path d="M20 350 L155 190 L285 320 L420 175 L590 350 Z" fill="url(#lgMountain1)" />
      <path d="M0 375 L110 250 L235 340 L370 225 L520 335 L640 270 L640 420 L0 420 Z" fill="url(#lgMountain2)" fillOpacity="0.65" />

      {/* Tanah & Jalur Klinik */}
      <path d="M0 365 Q180 330 350 355 T640 345 L640 520 L0 520 Z" fill="url(#lgGround)" />
      <path d="M275 372 Q295 435 235 510 L395 510 Q345 435 365 372 Z" fill="#FFFFFF" fillOpacity="0.82" />

      {/* Gedung Klinik Utama */}
      <rect x="175" y="212" width="290" height="162" rx="18" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="2.5" />
      {/* Sayap Kiri & Kanan */}
      <rect x="140" y="256" width="52" height="118" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="448" y="256" width="52" height="118" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />

      {/* Atap & Emblem Medis */}
      <rect x="255" y="176" width="130" height="44" rx="12" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
      <circle cx="320" cy="198" r="15" fill="#2563EB" />
      <rect x="317" y="189" width="6" height="18" rx="2" fill="#FFFFFF" />
      <rect x="311" y="195" width="18" height="6" rx="2" fill="#FFFFFF" />

      {/* Jendela Gedung */}
      {[200, 244, 288, 332, 376, 420].map((x) => (
        <rect key={`r1-${x}`} x={x} y="236" width="24" height="26" rx="6" fill="#DBEAFE" />
      ))}
      {[200, 244, 376, 420].map((x) => (
        <rect key={`r2-${x}`} x={x} y="280" width="24" height="26" rx="6" fill="#E0F2FE" />
      ))}
      {/* Pintu Kaca Lobi */}
      <rect x="282" y="294" width="76" height="80" rx="10" fill="#BFDBFE" />
      <rect x="292" y="304" width="26" height="70" rx="4" fill="#EFF6FF" />
      <rect x="322" y="304" width="26" height="70" rx="4" fill="#EFF6FF" />
      <rect x="268" y="284" width="104" height="14" rx="7" fill="#2563EB" fillOpacity="0.88" />

      {/* Pohon Pinus & Taman */}
      <g>
        <path d="M84 366 L104 294 L124 366 Z" fill="#5EEAD4" />
        <path d="M90 330 L104 276 L118 330 Z" fill="#99F6E4" />
        <rect x="101" y="366" width="6" height="18" rx="3" fill="#64748B" fillOpacity="0.5" />

        <path d="M518 368 L538 298 L558 368 Z" fill="#6EE7B7" />
        <path d="M524 334 L538 282 L552 334 Z" fill="#A7F3D0" />
        <rect x="535" y="368" width="6" height="18" rx="3" fill="#64748B" fillOpacity="0.5" />
      </g>

      {/* Ikon Medis Melayang (Floating Pastel Badges) */}
      <g>
        <rect x="78" y="156" width="56" height="56" rx="16" fill="#FFFFFF" stroke="#DBEAFE" strokeWidth="2" />
        <path d="M106 173 C101 167 91 171 94 180 C96 187 106 194 106 194 C106 194 116 187 118 180 C121 171 111 167 106 173 Z" fill="#F43F5E" fillOpacity="0.85" />
      </g>

      <g>
        <rect x="502" y="154" width="58" height="58" rx="16" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="2" />
        <path d="M515 183 H523 L528 172 L534 194 L539 180 L543 183 H548" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      <g>
        <rect x="120" y="396" width="126" height="44" rx="14" fill="#FFFFFF" stroke="#D1FAE5" strokeWidth="2" />
        <circle cx="142" cy="418" r="10" fill="#E8F8F0" />
        <circle cx="142" cy="418" r="4" fill="#059669" />
        <rect x="160" y="411" width="68" height="6" rx="3" fill="#CBD5E1" />
        <rect x="160" y="422" width="46" height="5" rx="2.5" fill="#E2E8F0" />
      </g>

      <g>
        <rect x="424" y="392" width="136" height="46" rx="14" fill="#FFFFFF" stroke="#DBEAFE" strokeWidth="2" />
        <circle cx="446" cy="415" r="10" fill="#EEF6FF" />
        <path d="M446 410 V420 M441 415 H451" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="464" y="408" width="76" height="6" rx="3" fill="#93C5FD" />
        <rect x="464" y="419" width="54" height="5" rx="2.5" fill="#E2E8F0" />
      </g>
    </svg>
  );
}
