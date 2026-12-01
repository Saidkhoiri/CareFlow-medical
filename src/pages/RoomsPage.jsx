import React, { useMemo, useState } from 'react';
import { Building2, CheckCircle2, Clock, Gauge } from 'lucide-react';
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
import { FilterTabBar, KpiCard, TableSkeleton } from '../components/ui/CommonUi';
import { clinicService } from '../services/clinicService';

const TREN_OKUPANSI = [
  { jam: '08:00', okupansi: 45 },
  { jam: '10:00', okupansi: 78 },
  { jam: '12:00', okupansi: 62 },
  { jam: '14:00', okupansi: 84 },
  { jam: '16:00', okupansi: 71 },
  { jam: '18:00', okupansi: 54 },
];

export function RoomsPage({ data, loading, onRefresh, notify }) {
  const [statusFilter, setStatusFilter] = useState('Semua');

  const kpi = useMemo(() => {
    const total = data.rooms.length;
    const available = data.rooms.filter((r) => r.status === 'Tersedia').length;
    const avgOccupancy =
      total > 0
        ? Math.round(
            data.rooms.reduce((sum, r) => sum + Number(r.occupancy_rate || 0), 0) / total
          )
        : 0;
    const avgSessionsPerDay = Math.max(8, Math.round((avgOccupancy / 100) * 16));
    return { total, available, avgOccupancy, avgSessionsPerDay };
  }, [data.rooms]);

  const filteredRooms = useMemo(() => {
    return data.rooms.filter(
      (r) => statusFilter === 'Semua' || r.status === statusFilter
    );
  }, [data.rooms, statusFilter]);

  const roomChartData = useMemo(() => {
    const available = data.rooms.filter((r) => r.status === 'Tersedia').length;
    const used = data.rooms.filter((r) => r.status === 'Digunakan').length;
    const maint = data.rooms.filter((r) => r.status === 'Pemeliharaan').length;
    return [
      { name: 'Tersedia', value: available, color: '#059669' },
      { name: 'Digunakan', value: used, color: '#2563EB' },
      { name: 'Pemeliharaan', value: maint, color: '#D97706' },
    ];
  }, [data.rooms]);

  const handleToggleStatus = async (room, nextStatus) => {
    try {
      await clinicService.updateRoomStatus(room, nextStatus);
      await onRefresh();
      notify(`Status ${room.name} diperbarui menjadi ${nextStatus}.`);
    } catch (err) {
      notify(err.message || 'Gagal memperbarui status ruangan', 'error');
    }
  };

  const statusPillStyle = (status) => {
    if (status === 'Tersedia') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Digunakan') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Ruang & Poli</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Pantau ketersediaan ruang tindakan, fasilitas alat medis, dan tingkat okupansi harian.
        </p>
      </div>

      {/* 4 KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="TOTAL RUANGAN"
          value={kpi.total}
          trend="3 Lantai"
          subtitle="poli & laboratorium"
          icon={Building2}
          variant="blue"
          loading={loading}
        />
        <KpiCard
          label="RUANG TERSEDIA"
          value={kpi.available}
          trend="Siap Pakai"
          subtitle="steril & siap"
          icon={CheckCircle2}
          variant="lavender"
          loading={loading}
        />
        <KpiCard
          label="TINGKAT OKUPANSI"
          value={kpi.avgOccupancy}
          suffix="%"
          trend="6,8%"
          subtitle="rata-rata utilitas"
          icon={Gauge}
          variant="mint"
          loading={loading}
        />
        <KpiCard
          label="RATA-RATA SESI/HARI"
          value={kpi.avgSessionsPerDay}
          trend="4,5%"
          subtitle="per ruang poli"
          icon={Clock}
          variant="peach"
          loading={loading}
        />
      </div>

      {/* Tabel + Donut Kanan */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 card-surface p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Direktori Ruang Tindakan & Poli
              </h2>
              <p className="text-xs text-slate-500">
                Klik status ruangan untuk mengubah kesiapan ruang secara real-time
              </p>
            </div>
            <FilterTabBar
              tabs={['Semua', 'Tersedia', 'Digunakan', 'Pemeliharaan']}
              activeTab={statusFilter}
              onChange={setStatusFilter}
              layoutId="room-filter-pill"
            />
          </div>

          {loading ? (
            <TableSkeleton rows={6} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">Kode</th>
                    <th className="py-2.5 px-3">Nama Ruangan & Lantai</th>
                    <th className="py-2.5 px-3">Fasilitas Medis</th>
                    <th className="py-2.5 px-3">Okupansi</th>
                    <th className="py-2.5 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredRooms.map((room) => (
                    <tr key={room.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 pr-3 font-bold text-blue-600 tabular-nums">
                        {room.room_code}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{room.name}</div>
                        <div className="text-[11px] text-slate-500">{room.floor}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 max-w-xs">{room.facilities}</td>
                      <td className="py-3 px-3 w-40">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                room.occupancy_rate >= 80
                                  ? 'bg-blue-600'
                                  : room.occupancy_rate >= 55
                                  ? 'bg-emerald-500'
                                  : 'bg-amber-500'
                              }`}
                              style={{ width: `${room.occupancy_rate}%` }}
                            />
                          </div>
                          <span className="font-bold text-slate-800 tabular-nums w-9 text-right">
                            {room.occupancy_rate}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <select
                          aria-label={`Status ${room.name}`}
                          value={room.status}
                          onChange={(e) => handleToggleStatus(room, e.target.value)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer focus:outline-none ${statusPillStyle(
                            room.status
                          )}`}
                        >
                          <option value="Tersedia">Tersedia</option>
                          <option value="Digunakan">Digunakan</option>
                          <option value="Pemeliharaan">Pemeliharaan</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 space-y-5">
          <div className="card-surface p-5">
            <h2 className="text-base font-bold text-slate-900">Ketersediaan Ruangan</h2>
            <p className="text-xs text-slate-500 mb-2">Proporsi kesiapan ruang poli saat ini</p>
            <div className="relative h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={roomChartData} dataKey="value" innerRadius={48} outerRadius={68} paddingAngle={3}>
                    {roomChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-slate-400">Ruang</span>
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  {data.rooms.length}
                </span>
              </div>
            </div>
            <div className="space-y-2 mt-1">
              {roomChartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-bold text-slate-800 tabular-nums">{item.value} ruang</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5">
            <h2 className="text-base font-bold text-slate-900">Tren Okupansi Harian</h2>
            <p className="text-xs text-slate-500 mb-3">Persentase pemakaian ruang per jam</p>
            <div className="h-[195px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={TREN_OKUPANSI} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="roomArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0D9488" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0D9488" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="jam" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => [`${v}%`, 'Okupansi']} />
                  <Area type="monotone" dataKey="okupansi" stroke="#0D9488" strokeWidth={2.5} fill="url(#roomArea)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
