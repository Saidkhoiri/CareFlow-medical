import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function CloudCurtainReveal() {
  const [isFinished, setIsFinished] = useState(false);

  if (isFinished) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden pointer-events-none select-none">
      {/* Tirai Awan Sisi Kiri */}
      <motion.div
        initial={{ x: '0%', opacity: 1 }}
        animate={{ x: '-120%', opacity: 0.95 }}
        transition={{ duration: 2.0, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 left-0 w-[62%]"
      >
        {/* Lapisan dasar awan lembut */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#F8FBFF] via-[#EEF6FF] to-[#E6F7F2]/95 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/95 shadow-[25px_0_80px_rgba(37,99,235,0.12)]" />

        {/* Gumpalan awan bertekstur di tepi kanan tirai kiri */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-24 top-[6%] w-72 h-72 rounded-full bg-gradient-to-b from-white via-[#F5FAFF] to-[#DCEEFF] dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950 shadow-[inset_-12px_-16px_30px_rgba(147,197,253,0.45),0_15px_35px_rgba(15,23,42,0.06)] dark:shadow-[inset_-12px_-16px_30px_rgba(99,102,241,0.22),0_15px_35px_rgba(2,6,23,0.45)]"
        />
        <motion.div
          animate={{ y: [0, 12, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-28 top-[30%] w-80 h-80 rounded-full bg-gradient-to-b from-white via-[#F7F5FF] to-[#E4DCFF] dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950 shadow-[inset_-14px_-18px_35px_rgba(196,181,253,0.4),0_15px_35px_rgba(15,23,42,0.06)] dark:shadow-[inset_-14px_-18px_35px_rgba(139,92,246,0.22),0_15px_35px_rgba(2,6,23,0.45)]"
        />
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 2.9, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -right-20 top-[56%] w-72 h-72 rounded-full bg-gradient-to-b from-white via-[#F2FBF8] to-[#D1F5EA] dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 shadow-[inset_-12px_-16px_30px_rgba(110,231,183,0.4),0_15px_35px_rgba(15,23,42,0.06)] dark:shadow-[inset_-12px_-16px_30px_rgba(20,184,166,0.18),0_15px_35px_rgba(2,6,23,0.45)]"
        />
        <div className="absolute -right-24 bottom-[4%] w-80 h-72 rounded-full bg-gradient-to-b from-white via-[#F8FBFF] to-[#E0F2FE] dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950 shadow-[inset_-12px_-16px_30px_rgba(125,211,252,0.4)] dark:shadow-[inset_-12px_-16px_30px_rgba(59,130,246,0.2)]" />
      </motion.div>

      {/* Tirai Awan Sisi Kanan */}
      <motion.div
        initial={{ x: '0%', opacity: 1 }}
        animate={{ x: '120%', opacity: 0.95 }}
        transition={{ duration: 2.0, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onAnimationComplete={() => setIsFinished(true)}
        className="absolute inset-y-0 right-0 w-[62%]"
      >
        {/* Lapisan dasar awan lembut */}
        <div className="absolute inset-0 bg-gradient-to-bl from-[#F8FBFF] via-[#F3EFFE] to-[#EEF6FF]/95 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/95 shadow-[-25px_0_80px_rgba(124,58,237,0.12)]" />

        {/* Gumpalan awan bertekstur di tepi kiri tirai kanan */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-24 top-[10%] w-72 h-72 rounded-full bg-gradient-to-b from-white via-[#F8F5FF] to-[#E6DEFF] dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950 shadow-[inset_12px_-16px_30px_rgba(196,181,253,0.45),0_15px_35px_rgba(15,23,42,0.06)] dark:shadow-[inset_12px_-16px_30px_rgba(139,92,246,0.22),0_15px_35px_rgba(2,6,23,0.45)]"
        />
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-28 top-[35%] w-80 h-80 rounded-full bg-gradient-to-b from-white via-[#F4FAFF] to-[#DCEEFF] dark:from-slate-800 dark:via-slate-900 dark:to-indigo-950 shadow-[inset_14px_-18px_35px_rgba(147,197,253,0.45),0_15px_35px_rgba(15,23,42,0.06)] dark:shadow-[inset_14px_-18px_35px_rgba(59,130,246,0.22),0_15px_35px_rgba(2,6,23,0.45)]"
        />
        <motion.div
          animate={{ y: [0, 9, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-20 bottom-[8%] w-76 h-76 rounded-full bg-gradient-to-b from-white via-[#F2FBF8] to-[#D1F5EA] dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 shadow-[inset_12px_-16px_30px_rgba(110,231,183,0.4),0_15px_35px_rgba(15,23,42,0.06)] dark:shadow-[inset_12px_-16px_30px_rgba(20,184,166,0.18),0_15px_35px_rgba(2,6,23,0.45)]"
        />
      </motion.div>

      {/* Awan Aksen Kecil Melayang di Tengah Saat Tirai Terbuka */}
      <motion.div
        initial={{ scale: 1, opacity: 0.95, x: 0 }}
        animate={{ scale: 1.35, opacity: 0, x: -90 }}
        transition={{ duration: 1.6, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:block absolute top-[22%] left-[43%] w-44 h-16 rounded-full bg-white/95 blur-[2px] shadow-[0_10px_25px_rgba(59,130,246,0.12)]"
      />
      <motion.div
        initial={{ scale: 1, opacity: 0.95, x: 0 }}
        animate={{ scale: 1.35, opacity: 0, x: 90 }}
        transition={{ duration: 1.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:block absolute bottom-[24%] right-[42%] w-48 h-16 rounded-full bg-white/95 blur-[2px] shadow-[0_10px_25px_rgba(13,148,136,0.12)]"
      />
    </div>
  );
}