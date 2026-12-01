import React, { useState } from 'react';
import { Check, Copy, Database, ExternalLink, Terminal } from 'lucide-react';
import { ModalDialog } from './ui/CommonUi';

const ENV_SNIPPET = `VITE_SUPABASE_URL=https://proyek-anda.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`;

export function SupabaseSetupModal({ open, onClose }) {
  const [copiedEnv, setCopiedEnv] = useState(false);

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(ENV_SNIPPET);
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Panduan Koneksi Database Supabase"
      subtitle="Ikuti 3 langkah berikut untuk mengaktifkan PostgreSQL & Realtime CareFlow Medical"
      maxWidth="max-w-xl"
    >
      <div className="space-y-4 text-sm text-slate-700">
        <div className="rounded-xl bg-amber-50 border border-amber-200/70 p-3.5 text-xs text-amber-800 leading-relaxed">
          Saat ini aplikasi berjalan dalam <strong>Mode Offline (Data Demo Lokal)</strong> karena
          variabel lingkungan <code>.env</code> belum dikonfigurasi. Seluruh fitur tetap dapat diuji,
          dan perubahan tersimpan sementara di browser Anda.
        </div>

        <div className="space-y-3">
          <div className="flex gap-3 p-3.5 rounded-xl border border-[#EEF2F6] bg-slate-50/70">
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              1
            </div>
            <div>
              <p className="font-semibold text-slate-900">Buat Proyek & Jalankan Skema SQL</p>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Buka <strong>Supabase Dashboard &rarr; SQL Editor</strong>, salin seluruh isi file{' '}
                <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-blue-700">
                  supabase/schema.sql
                </code>{' '}
                lalu klik <strong>Run</strong> untuk membuat 8 tabel, RLS policy, Realtime, dan data awal Indonesia.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-3.5 rounded-xl border border-[#EEF2F6] bg-slate-50/70">
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              2
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-900">Konfigurasi File .env</p>
              <p className="text-xs text-slate-600 mt-1">
                Salin <code>.env.example</code> menjadi <code>.env</code> di folder root proyek, lalu isi URL & Anon Key dari <em>Project Settings &rarr; API</em>:
              </p>
              <div className="mt-2 relative rounded-xl bg-slate-900 text-slate-100 p-3 font-mono text-[11px] overflow-x-auto">
                <button
                  type="button"
                  onClick={handleCopyEnv}
                  className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200"
                >
                  {copiedEnv ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  {copiedEnv ? 'Disalin' : 'Salin'}
                </button>
                <pre className="pr-14 whitespace-pre-wrap">{ENV_SNIPPET}</pre>
              </div>
            </div>
          </div>

          <div className="flex gap-3 p-3.5 rounded-xl border border-[#EEF2F6] bg-slate-50/70">
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              3
            </div>
            <div>
              <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                Restart Server Vite <Terminal className="w-3.5 h-3.5 text-slate-500" />
              </p>
              <p className="text-xs text-slate-600 mt-1">
                Jalankan ulang <code>npm run dev</code> agar variabel <code>VITE_SUPABASE_*</code> terbaca. Indikator di header akan otomatis berubah menjadi{' '}
                <span className="text-emerald-600 font-semibold">● Supabase Terhubung</span>.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#EEF2F6]">
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            <Database className="w-3.5 h-3.5" />
            Buka Supabase Dashboard
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            Mengerti
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
