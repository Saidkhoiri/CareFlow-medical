import React, { useEffect, useRef, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

/**
 * SpotlightCard — terinspirasi dari React Bits.
 * Melacak posisi kursor (x, y) pada saat hover untuk menampilkan cahaya radial lembut.
 */
export function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(37, 99, 235, 0.12)',
  onClick,
}) {
  const cardRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * CountUp — animasi spring halus untuk metrik numerik, Rupiah, dan persentase.
 */
export function CountUp({
  value = 0,
  prefix = '',
  suffix = '',
  decimals = 0,
  formatIndonesia = true,
  className = '',
}) {
  const numericTarget = Number(value) || 0;
  const spring = useSpring(0, { stiffness: 90, damping: 20, mass: 0.8 });
  const display = useTransform(spring, (latest) => {
    const rounded = decimals > 0 ? Number(latest.toFixed(decimals)) : Math.round(latest);
    if (formatIndonesia) {
      return `${prefix}${new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(rounded)}${suffix}`;
    }
    return `${prefix}${rounded}${suffix}`;
  });

  useEffect(() => {
    spring.set(numericTarget);
  }, [numericTarget, spring]);

  return <motion.span className={`tabular-nums ${className}`}>{display}</motion.span>;
}

/**
 * AnimatedList — animasi masuk bertahap (staggered) untuk daftar aktivitas & notifikasi.
 */
export function AnimatedList({ children, className = '' }) {
  const items = React.Children.toArray(children);

  return (
    <div className={className}>
      {items.map((child, idx) => (
        <motion.div
          key={child?.key ?? idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.28,
            delay: Math.min(idx * 0.055, 0.35),
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
}

/**
 * BlurText — efek transisi teks dari blur menjadi tajam untuk judul hero Login.
 */
export function BlurText({ text, className = '' }) {
  const words = String(text || '').split(' ');

  return (
    <h1 className={`flex flex-wrap gap-x-2 ${className}`}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(10px)', y: 8 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{
            duration: 0.45,
            delay: idx * 0.08,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {word}
        </motion.span>
      ))}
    </h1>
  );
}

/**
 * ShinyText — sorotan kilau halus untuk badge status atau peran aktif.
 */
export function ShinyText({ children, className = '' }) {
  return (
    <span
      className={`shiny-text inline-flex items-center bg-gradient-to-r from-current via-blue-400 to-current bg-clip-text ${className}`}
    >
      {children}
    </span>
  );
}
