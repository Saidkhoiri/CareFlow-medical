import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { useTheme } from '../../context/themeContext';

const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

const STARS = [
  { id: 's1', top: '24%', left: '18%', size: 3, delay: 0 },
  { id: 's2', top: '58%', left: '28%', size: 2.5, delay: 0.4 },
  { id: 's3', top: '30%', left: '42%', size: 2, delay: 0.8 },
  { id: 's4', top: '68%', left: '14%', size: 2, delay: 0.2 },
];

/**
 * ThemeSwitch — terinspirasi dari React Bits (Magnet + ClickSpark + Celestial Morph).
 * Menghadirkan efek tarikan magnet halus saat hover, percikan ClickSpark saat diklik,
 * serta transisi Matahari <-> Bulan Sabit dengan awan & bintang berkelip.
 */
export function ThemeSwitch({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();
  const btnRef = useRef(null);
  const [sparks, setSparks] = useState([]);

  // Efek Magnet (React Bits)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const magnetX = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.4 });
  const magnetY = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMouseMove = (e) => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const offsetX = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const offsetY = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    rawX.set(Math.max(-5, Math.min(5, offsetX)));
    rawY.set(Math.max(-4, Math.min(4, offsetY)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const handleToggle = () => {
    const rect = btnRef.current?.getBoundingClientRect();
    const origin = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : undefined;

    const burstId = Date.now();
    const nextDark = !isDark;
    setSparks((prev) => [...prev, { id: burstId, dark: nextDark }]);
    setTimeout(() => {
      setSparks((prev) => prev.filter((item) => item.id !== burstId));
    }, 650);

    toggleTheme(origin);
  };

  return (
    <motion.div
      style={{ x: magnetX, y: magnetY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative inline-flex items-center justify-center ${className}`}
    >
      {/* ClickSpark Burst Particles (React Bits) */}
      <AnimatePresence>
        {sparks.map((burst) => (
          <div
            key={burst.id}
            className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
            aria-hidden="true"
          >
            {SPARK_ANGLES.map((angle) => {
              const rad = (angle * Math.PI) / 180;
              const tx = Math.cos(rad) * 30;
              const ty = Math.sin(rad) * 26;
              return (
                <motion.span
                  key={angle}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                  animate={{ opacity: 0, x: tx, y: ty, scale: 1.15 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute w-1.5 h-1.5 rounded-full ${
                    burst.dark
                      ? 'bg-indigo-300 shadow-[0_0_8px_rgba(165,180,252,0.9)]'
                      : 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                  }`}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>

      <button
        ref={btnRef}
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
        title={isDark ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
        onClick={handleToggle}
        className={`group relative w-[68px] h-[34px] p-1 rounded-full border transition-colors duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/60 overflow-hidden select-none ${
          isDark
            ? 'bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-indigo-400/35 shadow-[inset_0_2px_6px_rgba(0,0,0,0.6),0_4px_14px_rgba(99,102,241,0.22)]'
            : 'bg-gradient-to-r from-sky-200 via-blue-100 to-amber-50 border-sky-300/75 shadow-[inset_0_2px_6px_rgba(14,165,233,0.16),0_4px_14px_rgba(59,130,246,0.16)]'
        }`}
      >
        {/* Scenery: Bintang Berkelip (Dark Mode) */}
        <AnimatePresence>
          {isDark && (
            <motion.div
              key="night-stars"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              {STARS.map((star) => (
                <motion.span
                  key={star.id}
                  style={{
                    top: star.top,
                    left: star.left,
                    width: star.size,
                    height: star.size,
                  }}
                  animate={{
                    opacity: [0.35, 1, 0.35],
                    scale: [0.85, 1.3, 0.85],
                  }}
                  transition={{
                    duration: 2.2,
                    delay: star.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute rounded-full bg-indigo-100 shadow-[0_0_5px_rgba(224,231,255,0.85)]"
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scenery: Awan Lembut (Light Mode) */}
        <AnimatePresence>
          {!isDark && (
            <motion.div
              key="day-clouds"
              initial={{ opacity: 0, x: 6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              <motion.div
                animate={{ x: [0, 2.5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute right-2.5 top-2 w-4 h-2 rounded-full bg-white/85 shadow-xs"
              />
              <motion.div
                animate={{ x: [0, -2, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute right-4 bottom-2 w-3 h-1.5 rounded-full bg-white/75"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Celestial Thumb: Matahari <-> Bulan Sabit */}
        <motion.div
          initial={false}
          animate={{ x: isDark ? 34 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24, mass: 0.8 }}
          whileTap={{ scale: 0.92 }}
          className={`relative z-10 w-[24px] h-[24px] rounded-full flex items-center justify-center shadow-md ${
            isDark
              ? 'bg-gradient-to-br from-indigo-100 via-slate-100 to-blue-200 shadow-[0_0_12px_rgba(165,180,252,0.7)]'
              : 'bg-gradient-to-br from-amber-300 via-amber-400 to-orange-400 shadow-[0_0_12px_rgba(251,191,36,0.65)]'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isDark ? (
              <motion.svg
                key="moon-icon"
                viewBox="0 0 24 24"
                className="w-3.5 h-3.5 text-indigo-900"
                initial={{ rotate: -45, scale: 0.6, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 45, scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M20.354 15.354A9 9 0 0 1 8.646 3.646 9.003 9.003 0 0 0 12 21a9.003 9.003 0 0 0 8.354-5.646Z"
                  fill="currentColor"
                />
                <circle cx="15.5" cy="9" r="1" fill="#818CF8" fillOpacity="0.45" />
              </motion.svg>
            ) : (
              <motion.svg
                key="sun-icon"
                viewBox="0 0 24 24"
                className="w-4 h-4 text-white"
                initial={{ rotate: -60, scale: 0.6, opacity: 0 }}
                animate={{ rotate: 360, scale: 1, opacity: 1 }}
                exit={{ rotate: 60, scale: 0.6, opacity: 0 }}
                transition={{
                  rotate: { duration: 14, repeat: Infinity, ease: 'linear' },
                  scale: { duration: 0.24 },
                  opacity: { duration: 0.2 },
                }}
                fill="none"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4.2" fill="currentColor" />
                <path
                  d="M12 2.5V5M12 19V21.5M4.93 4.93L6.7 6.7M17.3 17.3L19.07 19.07M2.5 12H5M19 12H21.5M4.93 19.07L6.7 17.3M17.3 6.7L19.07 4.93"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </motion.svg>
            )}
          </AnimatePresence>
        </motion.div>
      </button>
    </motion.div>
  );
}
