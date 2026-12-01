import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Wallet,
  XCircle,
} from 'lucide-react';
import { KpiCard, PatientAvatar, StatusBadge, TableSkeleton } from '../components/ui/CommonUi';
import { PaymentMethodBadge } from '../components/icons/ModernDuotoneIcons';
import { clinicService } from '../services/clinicService';
import { formatRupiah, formatTanggalID } from '../utils/formatters';

export function BillingPage({ data, loading, onRefresh, notify }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [processingId, setProcessingId] = useState(null);

  const kpi = useMemo(() => {
    const paidTxs = data.transactions.filter((t) => t.status === 'Lunas');
    const pendingTxs = data.transactions.filter((t) => t.status === 'Menunggu');
    const failedTxs = data.transactions.filter((t) => t.status === 'Gagal');

    const totalRevenue = paidTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
    const pendingAmount = pendingTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
    const failedAmount = failedTxs.reduce((s, t) => s + Number(t.amount || 0), 0);

    return {
      totalRevenue,
      paidCount: paidTxs.length,
      pendingCount: pendingTxs.length,
      pendingAmount,
      failedCount: failedTxs.length,
      failedAmount,
    };
  }, [data.transactions]);

  const filteredTx = useMemo(() => {
    return data.transactions.filter((tx) => {
      const matchMethod = methodFilter === 'Semua' || tx.payment_method === methodFilter;
      const matchStatus = statusFilter === 'Semua' || tx.status === statusFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q ||
        tx.tx_code?.toLowerCase().includes(q) ||
        tx.patient_name?.toLowerCase().includes(q) ||
        tx.treatment_name?.toLowerCase().includes(q);
      return matchMethod && matchStatus && matchSearch;
    });
  }, [data.transactions, methodFilter, statusFilter, searchTerm]);

  const alerts = useMemo(
    () =>
      data.transactions
        .filter((t) => t.status === 'Gagal' || t.status === 'Menunggu')
        .slice(0, 4),
    [data.transactions]
  );

  const handleConfirmPaid = async (tx) => {
    try {
      setProcessingId(tx.id);
      await clinicService.confirmTransactionPaid(tx);
      await onRefresh();
      notify(`Tagihan ${tx.tx_code} (${tx.patient_name}) dikonfirmasi Lunas.`);
    } catch (err) {
      notify(err.message || 'Gagal mengonfirmasi pembayaran', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Kasir & Tagihan
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Kelola transaksi pembayaran QRIS, Transfer Bank, Tunai, dan klaim asuransi klinik.
        </p>
      </div>

      {/* 4 KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="TOTAL PENDAPATAN"
          value={kpi.totalRevenue}
          prefix="Rp "
          trend="15,2%"
          subtitle="pembayaran masuk"
          icon={Wallet}
          variant="blue"
          loading={loading}
        />
        <KpiCard
          label="TRANSAKSI LUNAS"
          value={kpi.paidCount}
          trend="92%"
          subtitle="invoice terverifikasi"
          icon={CheckCircle2}
          variant="mint"
          loading={loading}
        />
        <KpiCard
          label="TAGIHAN TERTUNDA"
          value={kpi.pendingCount}
          subtitle={formatRupiah(kpi.pendingAmount)}
          icon={Clock}
          variant="peach"
          loading={loading}
        />
        <KpiCard
          label="GAGAL / REFUND"
          value={kpi.failedCount}
          subtitle={formatRupiah(kpi.failedAmount)}
          icon={XCircle}
          variant="rose"
          loading={loading}
        />
      </div>

      {/* Tabel Riwayat Transaksi */}
      <div className="card-surface p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Riwayat Transaksi & Pembayaran
            </h2>
            <p className="text-xs text-slate-500">
              Klik &ldquo;Konfirmasi Lunas&rdquo; untuk melunasi tagihan dan memperbarui status janji temu
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari kode atau pasien..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <select
              aria-label="Filter Metode"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700"
            >
              <option value="Semua">Semua Metode</option>
              <option value="QRIS">QRIS</option>
              <option value="Transfer Bank">Transfer Bank</option>
              <option value="Tunai">Tunai</option>
              <option value="Asuransi">Asuransi</option>
            </select>
            <select
              aria-label="Filter Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700"
            >
              <option value="Semua">Semua Status</option>
              <option value="Lunas">Lunas</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Gagal">Gagal</option>
            </select>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">ID Transaksi</th>
                  <th className="py-2.5 px-3">Pasien</th>
                  <th className="py-2.5 px-3">Layanan Medis</th>
                  <th className="py-2.5 px-3">Metode</th>
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Nominal</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredTx.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 pr-3 font-bold text-blue-600 tabular-nums">{tx.tx_code}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <PatientAvatar name={tx.patient_name} size="sm" />
                        <span className="font-semibold text-slate-900">{tx.patient_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{tx.treatment_name}</td>
                    <td className="py-3 px-3">
                      <PaymentMethodBadge method={tx.payment_method} />
                    </td>
                    <td className="py-3 px-3 text-slate-600 tabular-nums">
                      {formatTanggalID(tx.tx_date)}
                    </td>
                    <td className="py-3 px-3 font-bold text-slate-900 tabular-nums">
                      {formatRupiah(tx.amount)}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={tx.status} />
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {tx.status === 'Menunggu' ? (
                        <button
                          type="button"
                          disabled={processingId === tx.id}
                          onClick={() => handleConfirmPaid(tx)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {processingId === tx.id ? 'Memproses...' : 'Konfirmasi Lunas'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">
                          {tx.status === 'Lunas' ? 'Terverifikasi' : 'Perlu Tindak Lanjut'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Kartu Bawah: Settlement & Peringatan Tagihan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card-surface p-5">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            Ringkasan Settlement & Klaim Asuransi
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-500">Settlement QRIS & Transfer Terakhir</span>
              <span className="font-semibold text-slate-800">01 Des 2026</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-500">Jadwal Pencairan Berikutnya</span>
              <span className="font-semibold text-slate-800">03 Des 2026</span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-500">Total Klaim Asuransi Terverifikasi</span>
              <span className="font-bold text-emerald-700 tabular-nums">
                {formatRupiah(
                  data.transactions
                    .filter((t) => t.payment_method === 'Asuransi' && t.status === 'Lunas')
                    .reduce((s, t) => s + Number(t.amount || 0), 0)
                )}
              </span>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-slate-500">Tagihan Menunggu Penyelesaian</span>
              <span className="font-bold text-amber-700 tabular-nums">
                {formatRupiah(kpi.pendingAmount)}
              </span>
            </div>
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="text-base font-bold text-slate-900 mb-3">Peringatan Tagihan</h2>
          {alerts.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              Tidak ada tagihan bermasalah atau tertunda saat ini.
            </p>
          ) : (
            <div className="space-y-2.5">
              {alerts.map((al) => (
                <div
                  key={al.id}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                    al.status === 'Gagal'
                      ? 'bg-[#FDECEC]/60 border-rose-200/70'
                      : 'bg-[#FFF4E5]/70 border-amber-200/70'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        al.status === 'Gagal'
                          ? 'bg-rose-100/80 border-rose-200/80 text-rose-600'
                          : 'bg-amber-100/80 border-amber-200/80 text-amber-600'
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {al.tx_code} &bull; {al.patient_name}
                      </p>
                      <p className="text-[11px] text-slate-600 truncate">
                        {al.payment_method} &bull; {formatRupiah(al.amount)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={al.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
