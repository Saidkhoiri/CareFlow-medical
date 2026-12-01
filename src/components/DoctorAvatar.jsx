import React from 'react';
import { motion } from 'framer-motion';

function detectGender(name = '', explicitGender) {
  if (explicitGender === 'male' || explicitGender === 'cowok' || explicitGender === 'pria') {
    return 'male';
  }
  if (
    explicitGender === 'female' ||
    explicitGender === 'cewek' ||
    explicitGender === 'wanita'
  ) {
    return 'female';
  }

  const clean = name.toLowerCase();
  const femaleHints = ['nabila', 'clarissa', 'putri', 'ayu', 'siti', 'dewi', 'ratna', 'maya', 'alya'];
  if (femaleHints.some((hint) => clean.includes(hint))) {
    return 'female';
  }
  return 'male';
}

export function DoctorAvatar({ name = '', gender, size = 42, className = '' }) {
  const resolvedGender = detectGender(name, gender);
  const isFemale = resolvedGender === 'female';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1, y: [0, -1.5, 0] }}
      whileHover={{ scale: 1.07 }}
      transition={{
        opacity: { duration: 0.25 },
        scale: { type: 'spring', stiffness: 320, damping: 22 },
        y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
      }}
      style={{ width: size, height: size }}
      className={`relative rounded-full overflow-hidden shrink-0 border border-white shadow-sm select-none ${
        isFemale
          ? 'bg-gradient-to-br from-rose-100 via-pink-50 to-sky-100'
          : 'bg-gradient-to-br from-sky-100 via-blue-50 to-teal-100'
      } ${className}`}
      title={name}
    >
      {isFemale ? (
        /* Animasi Dokter Perempuan Ramah */
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Bahu & Jas Dokter */}
          <path
            d="M13 60C14 48 22 42 32 42C42 42 50 48 51 60"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          {/* Baju dalam pastel */}
          <path d="M25 43L32 56L39 43" fill="#FBCFE8" />
          {/* Stetoskop */}
          <path
            d="M23 44C23 50 27 54 32 54C37 54 41 50 41 44"
            stroke="#0284C7"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="32" cy="55" r="2.3" fill="#0EA5E9" />

          {/* Rambut Belakang */}
          <path
            d="M18 28C18 17 24 12 32 12C40 12 46 17 46 28V40C46 42 44 43 42 43H22C20 43 18 42 18 40V28Z"
            fill="#4A2C2A"
          />

          {/* Wajah */}
          <rect x="22" y="18" width="20" height="22" rx="10" fill="#FDE2C8" />

          {/* Poni Lembut */}
          <path
            d="M21 24C23 17 28 15 32 15C37 15 41 18 43 24C39 21 35 20 32 20C28 20 24 21 21 24Z"
            fill="#4A2C2A"
          />

          {/* Pipi Merah Muda & Senyum Ramah */}
          <circle cx="25.5" cy="31" r="2" fill="#FDA4AF" fillOpacity="0.65" />
          <circle cx="38.5" cy="31" r="2" fill="#FDA4AF" fillOpacity="0.65" />
          <circle cx="27.5" cy="28.5" r="1.4" fill="#1E293B" />
          <circle cx="36.5" cy="28.5" r="1.4" fill="#1E293B" />
          <path
            d="M28.5 33.5C29.8 35.4 34.2 35.4 35.5 33.5"
            stroke="#BE185D"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      ) : (
        /* Animasi Dokter Laki-Laki Ramah */
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          {/* Bahu & Jas Dokter */}
          <path
            d="M12 60C13 48 21 42 32 42C43 42 51 48 52 60"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          {/* Kemeja biru muda */}
          <path d="M25 43L32 55L39 43" fill="#BAE6FD" />
          {/* Stetoskop */}
          <path
            d="M22 44C22 50 26.5 54 32 54C37.5 54 42 50 42 44"
            stroke="#0F766E"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="32" cy="55" r="2.3" fill="#14B8A6" />

          {/* Wajah */}
          <rect x="22" y="18" width="20" height="22" rx="9.5" fill="#F6D5B8" />

          {/* Rambut Pria Rapi */}
          <path
            d="M21 24C21 15.5 26.5 12 32.5 12C38.5 12 43 16 43 24C40 20.5 36 19.5 32 19.5C27.5 19.5 24 21 21 24Z"
            fill="#1E293B"
          />

          {/* Alis & Senyum Ramah */}
          <path
            d="M25.5 26.2C26.5 25.5 28 25.5 29 26.2"
            stroke="#1E293B"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M35 26.2C36 25.5 37.5 25.5 38.5 26.2"
            stroke="#1E293B"
            strokeWidth="1.4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="27.5" cy="28.8" r="1.4" fill="#0F172A" />
          <circle cx="36.5" cy="28.8" r="1.4" fill="#0F172A" />
          <path
            d="M28.5 33.8C29.8 35.6 34.2 35.6 35.5 33.8"
            stroke="#0F172A"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      )}
    </motion.div>
  );
}