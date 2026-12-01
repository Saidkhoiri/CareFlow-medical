import React, { useMemo } from 'react';
import {
  Activity,
  Calendar,
  CalendarCheck2,
  Clock,
  CreditCard,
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
import { KpiCard, PatientAvatar, StatusBadge, TableSkeleton } from '../components/ui/CommonUi';
import { AnimatedList } from '../components/reactbits/Animations';
import { formatRupiah, formatTanggalID, formatWaktuRelatif } from '../utils/formatters';

const DONUT_COLORS = ['#2563EB', '#0D9488', '#7C3AED', '#F59E0B', '#EC4899'];

const TREN_KUNJUNGAN = [
  { hari: '25 Nov', kunjungan: 28, kontrol: 14 },
  { hari: '26 Nov', kunjungan: 34, kontrol: 18 },
  { hari: '27 Nov', kunjungan: 31, kontrol: 16 },
  { hari: '28 Nov', kunjungan: 42, kontrol: 22 },
  { hari: '29 Nov', kunjungan: 39, kontrol: 19 },
  { hari: '30 Nov', kunjungan: 46, kontrol: 25 },
  { hari: '01 Des', kunjungan: 52, kontrol: 28 },
];

export function DashboardPage({ data, loading, onNavigate, activeRole }) {
  const stats = useMemo(() => {
    const totalPatients = data.patients.length;
    const activeAppointments = data.appointments.filter(
      (a) => a.status === 'Terkonfirmasi' || a.status === 'Menunggu'
    ).length;
    const waitingQueue = data.appointments.filter((a) => a.status === 'Menunggu').length;
    const monthlyRevenue = data.transactions
      .filter((t) => t.status === 'Lunas')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    return { totalPatients, activeAppointments, waitingQueue, monthlyRevenue };
  }, [data]);

  const poliComposition = useMemo(() => {
    const map = {};
    data.treatments.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + Number(t.total_patients || 1);
    });
    const total = Object.values(map).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(map).map(([name, value], idx) => ({
      name,
      value,
      percent: Math.round((value / total) * 100),
      color: DONUT_COLORS[idx % DONUT_COLORS.length],
    }));
  }, [data.treatments]);

  const upcomingAppointments = useMemo(
    () => data.appointments.filter((a) => a.status !== 'Dibatalkan').slice(0, 6),
    [data.appointments]
  );

  const activityIcon = (category) => {
    if (category === 'payment') return <CreditCard className="w-4 h-4 text-emerald-600" />;
    if (category === 'booking') return <CalendarCheck2 className="w-4 h-4 text-blue-600" />;
    if (category === 'patient') return <Users className="w-4 h-4 text-violet-600" />;
    return <Activity className="w-4 h-4 text-amber-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Dashboard Operasional
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Ringkasan kunjungan pasien, jadwal pemeriksaan, dan performa klinik hari ini.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#EEF2F6] text-xs font-semibold text-slate-600 shadow-xs self-start sm:self-auto">
          <Calendar className="w-4 h-4 text-blue-600" />
          01 Nov &ndash; 01 Des 2026
        </div>
      </div>

      {/* 4 Kartu KPI Pastel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="TOTAL PASIEN"
          value={stats.totalPatients}
          trend="12,4%"
          subtitle="vs bulan lalu"
          icon={Users}
          variant="blue"
          loading={loading}
        />
        <KpiCard
          label="JANJI TEMU AKTIF"
          value={stats.activeAppointments}
          trend="8,1%"
          subtitle="terjadwal aktif"
          icon={CalendarCheck2}
          variant="lavender"
          loading={loading}
        />
        <KpiCard
          label="PENDAPATAN BULAN INI"
          value={activeRole === 'resepsionis' ? 0 : stats.monthlyRevenue}
          prefix="Rp "
          trend="15,3%"
          subtitle={activeRole === 'resepsionis' ? 'akses terbatas' : 'transaksi lunas'}
          icon={Wallet}
          variant="mint"
          loading={loading}
        />
        <KpiCard
          label="ANTREAN MENUNGGU"
          value={stats.waitingQueue}
          trend="3,2%"
          trendUp={false}
          subtitle="butuh konfirmasi"
          icon={Clock}
          variant="peach"
          loading={loading}
        />
      </div>

      {/* Grafik Tengah */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-surface p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Tren Kunjungan Pasien</h2>
              <p className="text-xs text-slate-500">Jumlah kunjungan harian dan pasien kontrol 7 hari terakhir</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EEF6FF] text-blue-700">
              Minggu Ini
            </span>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREN_KUNJUNGAN} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashAreaBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="dashAreaTeal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="hari" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #EEF2F6',
                    boxShadow: '0 10px 25px -5px rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="kunjungan"
                  name="Total Kunjungan"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#dashAreaBlue)"
                />
                <Area
                  type="monotone"
                  dataKey="kontrol"
                  name="Kontrol Rutin"
                  stroke="#0D9488"
                  strokeWidth={2}
                  fill="url(#dashAreaTeal)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 card-surface p-5 flex flex-col">
          <div>
            <h2 className="text-base font-bold text-slate-900">Komposisi Layanan Poli</h2>
            <p className="text-xs text-slate-500">Distribusi pasien per unit poli klinik</p>
          </div>
          <div className="relative h-[195px] w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={poliComposition}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={56}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {poliComposition.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => [`${val} pasien`, 'Jumlah']} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[11px] font-semibold text-slate-400">Total Poli</span>
              <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                {poliComposition.length}
              </span>
            </div>
          </div>
          <div className="space-y-2 mt-2">
            {poliComposition.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-slate-600 truncate">{item.name}</span>
                </div>
                <span className="font-bold text-slate-800 tabular-nums">{item.percent}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Baris Bawah: Jadwal Terdekat & Aktivitas Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-surface p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Jadwal Pemeriksaan Terdekat</h2>
              <p className="text-xs text-slate-500">Daftar antrean konsultasi & tindakan medis</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('appointments')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Lihat Semua &rarr;
            </button>
          </div>

          {loading ? (
            <TableSkeleton rows={5} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">Kode</th>
                    <th className="py-2.5 px-3">Pasien</th>
                    <th className="py-2.5 px-3">Dokter & Layanan</th>
                    <th className="py-2.5 px-3">Waktu</th>
                    <th className="py-2.5 px-3">Tarif</th>
                    <th className="py-2.5 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {upcomingAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 pr-3 font-bold text-blue-600 tabular-nums">
                        {apt.booking_code}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <PatientAvatar name={apt.patients?.full_name || 'Pasien'} size="sm" />
                          <div>
                            <div className="font-semibold text-slate-900">
                              {apt.patients?.full_name || '-'}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {apt.patients?.rm_number || '-'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">
                          {apt.doctors?.full_name || '-'}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {apt.treatments?.name || '-'}
                        </div>
                      </td>
                      <td className="py-3 px-3 tabular-nums">
                        <div className="font-semibold text-slate-800">
                          {formatTanggalID(apt.appointment_date)}
                        </div>
                        <div className="text-[11px] text-slate-500">{apt.appointment_time} WIB</div>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800 tabular-nums">
                        {formatRupiah(apt.treatments?.price || 0)}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <StatusBadge status={apt.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Aktivitas Terbaru</h2>
              <p className="text-xs text-slate-500">Log operasional real-time klinik</p>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500" title="Live" />
          </div>

          <AnimatedList className="space-y-3">
            {data.activityLogs.slice(0, 6).map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-3 p-3 rounded-xl bg-slate-50/70 border border-[#EEF2F6]"
              >
                <div className="w-8 h-8 rounded-full bg-white border border-slate-200/70 flex items-center justify-center shrink-0">
                  {activityIcon(log.category)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-800 truncate">{log.title}</p>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {formatWaktuRelatif(log.created_at)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                    {log.description}
                  </p>
                </div>
              </div>
            ))}
          </AnimatedList>
        </div>
      </div>
    </div>
  );
}
