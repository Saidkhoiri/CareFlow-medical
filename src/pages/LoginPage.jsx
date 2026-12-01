import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Stethoscope, User, Wallet } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { motion } from 'framer-motion';
import CloudCurtainReveal from '../components/CloudCurtainReveal';
import { BlurText } from '../components/reactbits/Animations';
import { ThemeSwitch } from '../components/reactbits/ThemeSwitch';
import { ROLE_LIST } from '../config/roles';

const ROLE_ICONS = {
  admin: ShieldCheck,
  resepsionis: User,
  dokter: Stethoscope,
  kasir: Wallet,
};

export function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('admin@careflow.id');
  const [password, setPassword] = useState('CareFlow2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();
    const matched =
      ROLE_LIST.find((r) => r.email.toLowerCase() === email.trim().toLowerCase()) || ROLE_LIST[0];
    onLogin(matched.id);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex items-center justify-center lg:justify-end bg-gradient-to-br from-[#EEF6FF] via-[#F3EFFE] to-[#E8F8F0] dark:from-[#0B1120] dark:via-[#111827] dark:to-[#0F172A]">
      {/* 1. Efek Tirai Awan Membuka */}
      <CloudCurtainReveal />

      {/* 2. Background Gambar Klinik Full-Screen (Diam Statis) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src="/images/clinic1.webp"
          alt="CareFlow Medical Clinic"
          className="w-full h-full object-cover object-center select-none dark:brightness-50 dark:contrast-110 transition-all duration-300"
        />
        {/* Overlay sangat tipis agar latar klinik tetap segar namun teks tetap mudah dibaca */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/10 via-transparent to-white/20 dark:from-slate-950/70 dark:via-slate-950/45 dark:to-slate-950/75" />
      </div>

      {/* 3. Logo CareFlow Medical Melayang di Pojok Kiri Atas */}
      <div className="fixed top-6 left-6 z-20 bg-white/60 dark:bg-slate-900/70 backdrop-blur-xl backdrop-saturate-150 border border-white/80 dark:border-slate-700/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_12px_30px_rgba(15,23,42,0.1)] rounded-2xl px-4 py-2.5">
        <BrandLogo />
      </div>

      {/* 3b. Toggle Tema Melayang di Pojok Kanan Atas */}
      <div className="fixed top-6 right-6 z-20 bg-white/60 dark:bg-slate-900/70 backdrop-blur-xl backdrop-saturate-150 border border-white/80 dark:border-slate-700/70 shadow-lg rounded-full p-1.5">
        <ThemeSwitch />
      </div>

      {/* 4. Pill Status Real-Time di Pojok Kiri Bawah */}
      <div className="hidden lg:flex fixed bottom-6 left-6 z-20 items-center gap-2.5 bg-white/60 dark:bg-slate-900/75 backdrop-blur-xl backdrop-saturate-150 border border-white/80 dark:border-slate-700/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_10px_25px_rgba(15,23,42,0.1)] rounded-full px-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-200">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>Sistem Operasional &amp; Rekam Medis Real-Time &bull; CareFlow Medical</span>
      </div>

      {/* 5. Kartu Login Glassmorphism di Sisi Kanan */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 w-full max-w-md mx-4 lg:mx-0 lg:mr-16 xl:mr-24 my-8 bg-white/60 dark:bg-slate-900/75 backdrop-blur-2xl backdrop-saturate-150 border border-t-white/90 border-l-white/85 border-r-white/55 border-b-white/55 dark:border-slate-700/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_24px_60px_rgba(15,23,42,0.16)] dark:shadow-[0_24px_60px_rgba(2,6,23,0.65)] rounded-3xl p-7 sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-white/75 dark:bg-slate-800/90 backdrop-blur-md border border-white/90 dark:border-slate-700 shadow-xs flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4">
            <User className="w-5 h-5" />
          </div>
          <BlurText
            text="Selamat Datang Kembali"
            className="text-2xl font-extrabold text-slate-900 dark:text-white justify-center tracking-tight"
          />
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Masuk untuk mengelola jadwal, pasien, dan operasional klinik
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@careflow.id"
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-white/80 dark:border-slate-700 bg-white/55 dark:bg-slate-800/80 backdrop-blur-md text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:bg-white/85 dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-400 transition-all"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none"
              />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-white/80 dark:border-slate-700 bg-white/55 dark:bg-slate-800/80 backdrop-blur-md text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:bg-white/85 dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-400 transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                aria-label="Tampilkan atau sembunyikan kata sandi"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500"
              />
              Ingat saya
            </label>
            <button
              type="button"
              onClick={() => onLogin('admin')}
              className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
            >
              Lupa kata sandi?
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600/95 to-blue-500/95 hover:from-blue-700 hover:to-blue-600 text-white text-sm font-semibold shadow-lg shadow-blue-500/25 transition-all cursor-pointer"
          >
            Masuk
          </button>

          <div className="relative flex items-center justify-center my-2">
            <div className="border-t border-slate-300/70 dark:border-slate-700 w-full" />
            <span className="px-3 text-xs text-slate-600 dark:text-slate-400 font-medium whitespace-nowrap">
              atau
            </span>
            <div className="border-t border-slate-300/70 dark:border-slate-700 w-full" />
          </div>

          <button
            type="button"
            onClick={() => onLogin('admin')}
            className="w-full py-2.5 rounded-xl border border-white/80 dark:border-slate-700 bg-white/60 dark:bg-slate-800/75 hover:bg-white/80 dark:hover:bg-slate-800 backdrop-blur-md text-slate-800 dark:text-slate-100 text-sm font-semibold flex items-center justify-center gap-2.5 transition-all cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            Lanjutkan dengan Google
          </button>
        </form>

        {/* 4 Tombol Demo Cepat Peran */}
        <div className="mt-6 pt-5 border-t border-white/70 dark:border-slate-700/70">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 text-center mb-3">
            Akses Cepat Demo Peran
          </p>
          <div className="grid grid-cols-2 gap-2">
            {ROLE_LIST.map((role) => {
              const Icon = ROLE_ICONS[role.id] || User;
              const btnLabel =
                role.id === 'admin' ? 'Masuk sebagai Admin' : role.label;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onLogin(role.id)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/80 dark:border-slate-700/80 bg-white/55 dark:bg-slate-800/75 hover:bg-white/85 dark:hover:bg-slate-800 backdrop-blur-md text-left transition-all cursor-pointer group"
                >
                  <Icon className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 truncate">
                      {btnLabel}
                    </div>
                    <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate">{role.userName}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-5 text-[11px] text-center font-medium text-slate-900 dark:text-slate-400">
          &copy; 2026 CareFlow Medical &bull; Sistem Manajemen Klinik
        </p>
      </motion.div>
    </div>
  );
}