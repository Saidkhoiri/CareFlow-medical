import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  Star,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FilterTabBar, KpiCard, StatusBadge } from '../components/ui/CommonUi';
import { downloadCsvFile, formatRupiah, formatTanggalID } from '../utils/formatters';
import { printExecutiveReport } from '../utils/printReport';

const SERIES_BY_PERIOD = {
  Bulanan: [
    { label: 'Jul', omzet: 84500000 },
    { label: 'Agu', omzet: 96200000 },
    { label: 'Sep', omzet: 108400000 },
    { label: 'Okt', omzet: 118900000 },
    { label: 'Nov', omzet: 132400000 },
    { label: 'Des', omzet: 148750000 },
  ],
  Kuartalan: [
    { label: 'Q1 2026', omzet: 245000000 },
    { label: 'Q2 2026', omzet: 289000000 },
    { label: 'Q3 2026', omzet: 312000000 },
    { label: 'Q4 2026', omzet: 399550000 },
  ],
  Tahunan: [
    { label: '2023', omzet: 890000000 },
    { label: '2024', omzet: 1120000000 },
    { label: '2025', omzet: 1345000000 },
    { label: '2026', omzet: 1487500000 },
  ],
};

const PAYMENT_METHODS = ['QRIS', 'Transfer Bank', 'Tunai', 'Asuransi'];

export function ReportsPage({ data, loading, activeRole, notify }) {
  const [period, setPeriod] = useState('Bulanan');
  const [txStatusFilter, setTxStatusFilter] = useState('Semua');

  const kpi = useMemo(() => {
    const paidTxs = data.transactions.filter((t) => t.status === 'Lunas');
    const pendingTxs = data.transactions.filter((t) => t.status === 'Menunggu');

    const liveRevenue = paidTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
    const pendingAmount = pendingTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
    const totalBilled = liveRevenue + pendingAmount;
    const collectionRate = totalBilled > 0 ? Math.round((liveRevenue / totalBilled) * 100) : 0;

    const totalVisits = data.appointments.length;
    const effectiveVisits = data.appointments.filter(
      (a) => a.status === 'Terkonfirmasi' || a.status === 'Selesai'
    ).length;
    const cancelled = data.appointments.filter((a) => a.status === 'Dibatalkan').length;
    const cancelRate = totalVisits > 0 ? (cancelled / totalVisits) * 100 : 0;
    const avgTx = paidTxs.length > 0 ? Math.round(liveRevenue / paidTxs.length) : 0;

    const avgOccupancy =
      data.rooms.length > 0
        ? Math.round(
            data.rooms.reduce((sum, r) => sum + Number(r.occupancy_rate || 0), 0) /
              data.rooms.length
          )
        : 0;

    return {
      liveRevenue,
      pendingAmount,
      paidCount: paidTxs.length,
      collectionRate,
      totalVisits,
      effectiveVisits,
      cancelled,
      cancelRate,
      avgTx,
      avgOccupancy,
    };
  }, [data]);

  const periodStats = useMemo(() => {
    const arr = SERIES_BY_PERIOD[period] || [];
    const maxVal = Math.max(...arr.map((i) => i.omzet), 0);
    const avgVal =
      arr.length > 0 ? Math.round(arr.reduce((s, i) => s + i.omzet, 0) / arr.length) : 0;
    const first = arr[0]?.omzet || 1;
    const last = arr[arr.length - 1]?.omzet || 0;
    const growth = (((last - first) / first) * 100).toFixed(1);
    return { maxVal, avgVal, growth };
  }, [period]);

  const visitSummary = useMemo(() => {
    const total = data.appointments.length || 1;
    const items = [
      {
        name: 'Terkonfirmasi',
        value: data.appointments.filter((a) => a.status === 'Terkonfirmasi').length,
        color: '#2563EB',
      },
      {
        name: 'Selesai',
        value: data.appointments.filter((a) => a.status === 'Selesai').length,
        color: '#059669',
      },
      {
        name: 'Menunggu',
        value: data.appointments.filter((a) => a.status === 'Menunggu').length,
        color: '#D97706',
      },
      {
        name: 'Dibatalkan',
        value: data.appointments.filter((a) => a.status === 'Dibatalkan').length,
        color: '#DC2626',
      },
    ];
    return items.map((item) => ({
      ...item,
      pct: Math.round((item.value / total) * 100),
    }));
  }, [data.appointments]);

  const paymentMethodSummary = useMemo(() => {
    const totalAmount =
      data.transactions
        .filter((t) => t.status !== 'Gagal')
        .reduce((s, t) => s + Number(t.amount || 0), 0) || 1;

    const methodColors = {
      QRIS: '#2563EB',
      'Transfer Bank': '#7C3AED',
      Tunai: '#059669',
      Asuransi: '#0D9488',
    };

    return PAYMENT_METHODS.map((method) => {
      const matching = data.transactions.filter(
        (t) => t.payment_method === method && t.status !== 'Gagal'
      );
      const amount = matching.reduce((s, t) => s + Number(t.amount || 0), 0);
      return {
        method,
        count: matching.length,
        amount,
        pct: Math.round((amount / totalAmount) * 100),
        color: methodColors[method] || '#64748B',
      };
    });
  }, [data.transactions]);

  const topRevenueTreatments = useMemo(() => {
    const list = data.treatments.map((t) => ({
      id: t.id,
      name: t.name,
      category: t.category,
      price: Number(t.price || 0),
      patients: Number(t.total_patients || 0),
      revenue: Number(t.price || 0) * Math.max(1, Number(t.total_patients || 1)),
    }));
    list.sort((a, b) => b.revenue - a.revenue);
    const top = list.slice(0, 5);
    const maxRev = top[0]?.revenue || 1;
    const colors = ['#2563EB', '#7C3AED', '#0D9488', '#D97706', '#EC4899'];
    return top.map((item, idx) => ({
      ...item,
      pct: Math.round((item.revenue / maxRev) * 100),
      color: colors[idx % colors.length],
    }));
  }, [data.treatments]);

  const doctorPerformance = useMemo(() => {
    return data.doctors.slice(0, 6).map((doc) => {
      const count = data.appointments.filter((a) => a.doctor_id === doc.id).length;
      return { ...doc, appointmentCount: count };
    });
  }, [data.doctors, data.appointments]);

  const ledgerTransactions = useMemo(() => {
    return data.transactions.filter(
      (tx) => txStatusFilter === 'Semua' || tx.status === txStatusFilter
    );
  }, [data.transactions, txStatusFilter]);

  const handleExportCsv = (typeLabel) => {
    const headers = [
      'Kode Transaksi',
      'Nama Pasien',
      'Layanan Medis',
      'Metode Pembayaran',
      'Tanggal',
      'Nominal (Rp)',
      'Status',
    ];
    const rows = data.transactions.map((tx) => [
      tx.tx_code,
      tx.patient_name,
      tx.treatment_name,
      tx.payment_method,
      formatTanggalID(tx.tx_date),
      tx.amount,
      tx.status,
    ]);
    const ext = typeLabel === 'Excel' ? 'xls.csv' : 'csv';
    downloadCsvFile(`laporan-keuangan-careflow-${period.toLowerCase()}.${ext}`, headers, rows);
    notify(`Laporan ${typeLabel} berhasil diunduh dari data live.`);
  };

  const handleExportPdf = () => {
    printExecutiveReport({
      data,
      period,
      series: SERIES_BY_PERIOD[period],
      activeRole,
    });
    notify('Dokumen laporan PDF formal siap dicetak / disimpan.');
  };

  return (
    <div className="space-y-6">
      {/* HEADER HALAMAN */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#EEF6FF] border border-blue-100 text-blue-700 text-[11px] font-bold mb-1.5">
            <BarChart3 className="w-3.5 h-3.5" />
            RINGKASAN EKSEKUTIF KLINIK
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Laporan & Analitik
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Evaluasi omzet terperinci, performa dokter, metode pembayaran, dan ekspor PDF formal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="text-xs font-semibold text-slate-600 bg-white border border-[#EEF2F6] px-3 py-2 rounded-xl">
            01 Nov &ndash; 01 Des 2026
          </div>
          <button
            type="button"
            onClick={() => handleExportCsv('CSV')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-violet-600" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => handleExportCsv('Excel')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            Excel
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak / Ekspor PDF
          </button>
        </div>
      </div>

      {/* 4 KPI UTAMA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="TOTAL OMZET LUNAS"
          value={kpi.liveRevenue}
          prefix="Rp "
          trend="15,3%"
          subtitle={`${kpi.paidCount} invoice terverifikasi`}
          icon={Wallet}
          variant="blue"
          loading={loading}
        />
        <KpiCard
          label="TOTAL KUNJUNGAN"
          value={kpi.totalVisits}
          trend="8,4%"
          subtitle={`${kpi.effectiveVisits} jadwal aktif/selesai`}
          icon={CalendarCheck2}
          variant="lavender"
          loading={loading}
        />
        <KpiCard
          label="RATA-RATA TRANSAKSI"
          value={kpi.avgTx}
          prefix="Rp "
          trend="6,7%"
          subtitle="per transaksi lunas"
          icon={BarChart3}
          variant="mint"
          loading={loading}
        />
        <KpiCard
          label="TINGKAT PEMBATALAN"
          value={kpi.cancelRate}
          suffix="%"
          decimals={1}
          trend="1,2%"
          trendUp={false}
          subtitle={`${kpi.cancelled} dari ${kpi.totalVisits} jadwal`}
          icon={TrendingDown}
          variant="rose"
          loading={loading}
        />
      </div>

      {/* RINGKASAN EKSEKUTIF */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Ringkasan Eksekutif & Rasio Kesehatan Operasional
            </h2>
            <p className="text-xs text-slate-500">
              Ikhtisar performa keuangan, efektivitas layanan, dan utilitas fasilitas klinik
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-bold">
            Performa Sehat
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EEF2F6]">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Rasio Pelunasan</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">
              {kpi.collectionRate}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
              Tertunda: {formatRupiah(kpi.pendingAmount)}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EEF2F6]">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Efektivitas Kunjungan</span>
              <Activity className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">
              {kpi.effectiveVisits} / {kpi.totalVisits}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Pasien terlayani & terkonfirmasi
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EEF2F6]">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Okupansi Ruang Poli</span>
              <Building2 className="w-3.5 h-3.5 text-teal-600" />
            </div>
            <div className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">
              {kpi.avgOccupancy}%
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Dari {data.rooms.length} ruang operasional
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#EEF2F6]">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Basis Pasien Aktif</span>
              <Users className="w-3.5 h-3.5 text-violet-600" />
            </div>
            <div className="mt-1 text-lg font-extrabold text-slate-900 tabular-nums">
              {data.patients.length} Pasien
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              {data.doctors.length} dokter spesialis & umum
            </div>
          </div>
        </div>
      </div>

      {/* ANALITIK PENDAPATAN & RINGKASAN STATUS KUNJUNGAN */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 min-w-0 card-surface p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Analitik Pendapatan</h2>
              <p className="text-xs text-slate-500">
                Tren pertumbuhan omzet klinik ({period})
              </p>
            </div>
            <FilterTabBar
              tabs={['Bulanan', 'Kuartalan', 'Tahunan']}
              activeTab={period}
              onChange={setPeriod}
              layoutId="rep-period-pill"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
            <div className="px-3 py-2 rounded-xl bg-[#EEF6FF]/70 border border-blue-100/80">
              <span className="text-[10px] font-bold uppercase text-blue-700">Puncak Omzet</span>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
                {formatRupiah(periodStats.maxVal)}
              </p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#EEF2F6]">
              <span className="text-[10px] font-bold uppercase text-slate-500">Rata-rata</span>
              <p className="text-xs sm:text-sm font-extrabold text-slate-900 tabular-nums mt-0.5">
                {formatRupiah(periodStats.avgVal)}
              </p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#E8F8F0]/70 border border-emerald-100">
              <span className="text-[10px] font-bold uppercase text-emerald-700">Pertumbuhan</span>
              <p className="text-xs sm:text-sm font-extrabold text-emerald-700 tabular-nums mt-0.5 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />+{periodStats.growth}%
              </p>
            </div>
          </div>

          <div className="h-[230px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={SERIES_BY_PERIOD[period]}
                margin={{ top: 10, right: 12, left: 6, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="repArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.24} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000000)} Jt`}
                />
                <Tooltip formatter={(val) => [formatRupiah(val), 'Pendapatan']} />
                <Area
                  type="monotone"
                  dataKey="omzet"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#repArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-4 min-w-0 card-surface p-5 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Ringkasan Status Kunjungan</h2>
            <p className="text-xs text-slate-500">Proporsi status seluruh janji temu</p>
          </div>

          <div className="flex justify-center my-2">
            <div className="relative w-[190px] h-[190px]">
              <PieChart width={190} height={190}>
                <Pie
                  data={visitSummary}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {visitSummary.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Kunjungan
                </span>
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {data.appointments.length}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#EEF2F6] pt-3">
            {visitSummary.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-bold text-slate-800 tabular-nums">
                  {item.value}{' '}
                  <span className="text-[11px] font-medium text-slate-400">({item.pct}%)</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RINCIAN METODE PEMBAYARAN & LAYANAN PENYUMBANG OMZET */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 card-surface p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Rincian Metode Pembayaran</h2>
              <p className="text-xs text-slate-500">
                Distribusi transaksi valid (Lunas & Menunggu)
              </p>
            </div>
            <CreditCard className="w-4 h-4 text-blue-600" />
          </div>

          <div className="space-y-3 mt-4">
            {paymentMethodSummary.map((pm) => (
              <div
                key={pm.method}
                className="p-3 rounded-xl bg-[#F8FAFC] border border-[#EEF2F6] space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: pm.color }}
                    />
                    <span className="font-bold text-slate-800">{pm.method}</span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      ({pm.count} trx)
                    </span>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="font-bold text-slate-900">{formatRupiah(pm.amount)}</span>
                    <span className="ml-1.5 text-[11px] font-semibold text-slate-500">
                      {pm.pct}%
                    </span>
                  </div>
                </div>
                <div className="h-2 rounded-full bg-slate-200/70 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(pm.pct, 4)}%`, backgroundColor: pm.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-7 card-surface p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Layanan Penyumbang Omzet Tertinggi
              </h2>
              <p className="text-xs text-slate-500">
                Peringkat kontribusi pendapatan kumulatif per layanan medis
              </p>
            </div>
            <span className="text-[11px] font-semibold text-blue-600">Top 5 Layanan</span>
          </div>

          <div className="space-y-3.5 mt-4">
            {topRevenueTreatments.map((t, idx) => (
              <div key={t.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px] flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{t.name}</p>
                      <p className="text-[10px] text-slate-400 tabular-nums">
                        {t.category} &bull; {t.patients} pasien &times; {formatRupiah(t.price)}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900 tabular-nums shrink-0">
                    {formatRupiah(t.revenue)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${t.pct}%`, backgroundColor: t.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PERFORMA DOKTER & POLI */}
      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Ringkasan Performa Dokter & Poli
            </h2>
            <p className="text-xs text-slate-500">
              Beban jadwal konsultasi, penempatan poli, dan rating kepuasan pasien
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-2 pr-3">Nama Dokter</th>
                <th className="py-2 px-3">Spesialisasi</th>
                <th className="py-2 px-3">Unit Poli</th>
                <th className="py-2 px-3 text-center">Jumlah Jadwal</th>
                <th className="py-2 px-3 text-center">Rating</th>
                <th className="py-2 pl-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {doctorPerformance.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 pr-3 font-semibold text-slate-900">{doc.full_name}</td>
                  <td className="py-2.5 px-3 text-slate-600">{doc.specialty}</td>
                  <td className="py-2.5 px-3 text-slate-600">{doc.room_name}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-slate-800 tabular-nums">
                    {doc.appointmentCount} jadwal
                  </td>
                  <td className="py-2.5 px-3 text-center tabular-nums">
                    <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {Number(doc.rating).toFixed(1)}
                    </span>
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <StatusBadge status={doc.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* BUKU BESAR RINCIAN TRANSAKSI PERIODE BERJALAN */}
      <div className="card-surface p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Buku Besar Rincian Transaksi Periode Berjalan
            </h2>
            <p className="text-xs text-slate-500">
              Daftar audit transaksi kasir & tagihan yang tercatat pada sistem
            </p>
          </div>
          <FilterTabBar
            tabs={['Semua', 'Lunas', 'Menunggu', 'Gagal']}
            activeTab={txStatusFilter}
            onChange={setTxStatusFilter}
            layoutId="rep-ledger-pill"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Kode</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Nama Pasien</th>
                <th className="py-2.5 px-3">Layanan Medis</th>
                <th className="py-2.5 px-3">Metode</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {ledgerTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 pr-3 font-bold text-blue-600 tabular-nums">
                    {tx.tx_code}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 tabular-nums">
                    {formatTanggalID(tx.tx_date)}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{tx.patient_name}</td>
                  <td className="py-2.5 px-3 text-slate-600">{tx.treatment_name}</td>
                  <td className="py-2.5 px-3 text-slate-700 font-medium">{tx.payment_method}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={tx.status} />
                  </td>
                  <td className="py-2.5 pl-3 text-right font-bold text-slate-900 tabular-nums">
                    {formatRupiah(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50/80 text-xs font-bold">
                <td colSpan={6} className="py-3 px-3 text-right text-slate-700">
                  Total Omzet Terverifikasi (Lunas):
                </td>
                <td className="py-3 pl-3 text-right text-emerald-700 tabular-nums">
                  {formatRupiah(kpi.liveRevenue)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* PANEL EKSPOR CEPAT */}
      <div className="card-surface p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Ekspor Cepat Dokumen Laporan</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih format unduhan sesuai kebutuhan audit keuangan atau presentasi manajemen
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => handleExportCsv('CSV')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-[#EEF6FF] hover:border-blue-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-violet-600" />
              Ekspor CSV
            </button>
            <button
              type="button"
              onClick={() => handleExportCsv('Excel')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-[#E8F8F0] hover:border-emerald-200 text-xs font-semibold text-slate-700 hover:text-emerald-700 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Ekspor Excel
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              Ekspor PDF Resmi ({data.transactions.length} Transaksi)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
