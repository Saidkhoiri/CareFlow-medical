import React, { useMemo, useState } from 'react';
import { DoctorAvatar } from '../components/DoctorAvatar';
import {
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ConfirmDeleteModal,
  FilterTabBar,
  KpiCard,
  ModalDialog,
  PatientAvatar,
  StatusBadge,
  TableSkeleton,
} from '../components/ui/CommonUi';
import { AnimatedList } from '../components/reactbits/Animations';
import { clinicService } from '../services/clinicService';
import { formatRupiah, formatTanggalID } from '../utils/formatters';

const DAILY_TREND = [
  { tgl: '25 Nov', total: 14 },
  { tgl: '26 Nov', total: 19 },
  { tgl: '27 Nov', total: 17 },
  { tgl: '28 Nov', total: 24 },
  { tgl: '29 Nov', total: 21 },
  { tgl: '30 Nov', total: 27 },
  { tgl: '01 Des', total: 32 },
];

export function AppointmentsPage({ data, loading, activeRole, onRefresh, notify }) {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDay, setSelectedDay] = useState('2026-12-01');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: '',
    treatment_id: '',
    room_id: '',
    appointment_date: '2026-12-01',
    appointment_time: '09:30',
    payment_method: 'QRIS',
    status: 'Menunggu',
    notes: '',
  });

  const isReadOnlyKasir = activeRole === 'kasir';

  const kpi = useMemo(() => {
    const total = data.appointments.length;
    const confirmed = data.appointments.filter(
      (a) => a.status === 'Terkonfirmasi' || a.status === 'Selesai'
    ).length;
    const waiting = data.appointments.filter((a) => a.status === 'Menunggu').length;
    const cancelled = data.appointments.filter((a) => a.status === 'Dibatalkan').length;
    return { total, confirmed, waiting, cancelled };
  }, [data.appointments]);

  const filteredAppointments = useMemo(() => {
    return data.appointments.filter((apt) => {
      const matchTab = statusFilter === 'Semua' || apt.status === statusFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q ||
        apt.booking_code?.toLowerCase().includes(q) ||
        apt.patients?.full_name?.toLowerCase().includes(q) ||
        apt.doctors?.full_name?.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [data.appointments, statusFilter, searchTerm]);

  const paymentChartData = useMemo(() => {
    const lunas = data.appointments.filter((a) => a.payment_status === 'Lunas').length;
    const menunggu = data.appointments.filter((a) => a.payment_status === 'Menunggu').length;
    const batal = data.appointments.filter((a) => a.payment_status === 'Dibatalkan').length;
    return [
      { name: 'Lunas', value: lunas, color: '#059669' },
      { name: 'Menunggu', value: menunggu, color: '#D97706' },
      { name: 'Dibatalkan', value: batal, color: '#DC2626' },
    ];
  }, [data.appointments]);

  const recentRequests = useMemo(
    () => data.appointments.filter((a) => a.status === 'Menunggu').slice(0, 4),
    [data.appointments]
  );

  const calendarDays = [
    { label: 'Sen', date: '30 Nov', iso: '2026-11-30' },
    { label: 'Sel', date: '01 Des', iso: '2026-12-01' },
    { label: 'Rab', date: '02 Des', iso: '2026-12-02' },
    { label: 'Kam', date: '03 Des', iso: '2026-12-03' },
    { label: 'Jum', date: '04 Des', iso: '2026-12-04' },
    { label: 'Sab', date: '05 Des', iso: '2026-12-05' },
  ];

  const handleOpenCreate = () => {
    setEditingAppointment(null);
    setForm({
      patient_id: data.patients[0]?.id || '',
      doctor_id: data.doctors[0]?.id || '',
      treatment_id: data.treatments[0]?.id || '',
      room_id: data.rooms[0]?.id || '',
      appointment_date: selectedDay,
      appointment_time: '10:30',
      payment_method: 'QRIS',
      status: 'Menunggu',
      notes: '',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (apt) => {
    const linkedTx = data.transactions.find((t) => t.appointment_id === apt.id);
    setEditingAppointment(apt);
    setForm({
      patient_id: apt.patient_id || data.patients[0]?.id || '',
      doctor_id: apt.doctor_id || data.doctors[0]?.id || '',
      treatment_id: apt.treatment_id || data.treatments[0]?.id || '',
      room_id: apt.room_id || data.rooms[0]?.id || '',
      appointment_date: apt.appointment_date || selectedDay,
      appointment_time: apt.appointment_time || '09:30',
      payment_method: linkedTx?.payment_method || 'QRIS',
      status: apt.status || 'Menunggu',
      notes: apt.notes || '',
    });
    setModalOpen(true);
  };

  const closeFormModal = () => {
    setModalOpen(false);
    setEditingAppointment(null);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.treatment_id || !form.room_id) {
      notify('Pastikan pasien, dokter, layanan, dan ruangan sudah dipilih.', 'error');
      return;
    }
    try {
      setSubmitting(true);
      if (editingAppointment) {
        await clinicService.updateAppointment(editingAppointment, form);
        await onRefresh();
        notify(`Janji temu ${editingAppointment.booking_code} berhasil diperbarui.`);
      } else {
        await clinicService.createAppointment(form);
        await onRefresh();
        notify('Janji temu baru berhasil dibuat beserta tagihan kasir.');
      }
      closeFormModal();
    } catch (err) {
      notify(
        err.message ||
          (editingAppointment ? 'Gagal memperbarui janji temu' : 'Gagal membuat janji temu'),
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const deletedCode = deleteTarget.booking_code;
      await clinicService.deleteAppointment(deleteTarget);
      setDeleteTarget(null);
      await onRefresh();
      notify(`Janji temu ${deletedCode} berhasil dihapus.`);
    } catch (err) {
      notify(err.message || 'Gagal menghapus janji temu', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (apt, nextStatus) => {
    try {
      await clinicService.updateAppointmentStatus(apt, nextStatus);
      await onRefresh();
      notify(`Janji temu ${apt.booking_code} diubah menjadi ${nextStatus}.`);
    } catch (err) {
      notify(err.message || 'Gagal memperbarui status', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Janji Temu</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola pendaftaran pasien, konfirmasi antrean dokter, dan sinkronisasi tagihan.
          </p>
        </div>
        {!isReadOnlyKasir && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Janji Temu Baru
          </button>
        )}
      </div>

      {/* 4 KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="TOTAL JANJI TEMU"
          value={kpi.total}
          trend="11,2%"
          subtitle="bulan berjalan"
          icon={Calendar}
          variant="blue"
          loading={loading}
        />
        <KpiCard
          label="TERKONFIRMASI"
          value={kpi.confirmed}
          trend="9,4%"
          subtitle="siap dilayani"
          icon={CheckCircle2}
          variant="mint"
          loading={loading}
        />
        <KpiCard
          label="MENUNGGU"
          value={kpi.waiting}
          trend="4,0%"
          subtitle="perlu konfirmasi"
          icon={Clock}
          variant="peach"
          loading={loading}
        />
        <KpiCard
          label="DIBATALKAN"
          value={kpi.cancelled}
          trend="1,8%"
          trendUp={false}
          subtitle="reschedule / batal"
          icon={XCircle}
          variant="rose"
          loading={loading}
        />
      </div>

      {/* Tabel Utama + Widget Kanan */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 card-surface p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Manajemen Janji Temu</h2>
              <p className="text-xs text-slate-500">
                {isReadOnlyKasir
                  ? 'Mode lihat status pembayaran untuk staf kasir'
                  : 'Konfirmasi, selesaikan, atau batalkan jadwal pasien'}
              </p>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari kode, pasien, dokter..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-blue-400"
              />
            </div>
          </div>

          <div className="mb-4">
            <FilterTabBar
              tabs={['Semua', 'Terkonfirmasi', 'Menunggu', 'Selesai', 'Dibatalkan']}
              activeTab={statusFilter}
              onChange={setStatusFilter}
              layoutId="apt-filter-pill"
            />
          </div>

          {loading ? (
            <TableSkeleton rows={6} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[880px]">
                <thead>
                  <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">Kode</th>
                    <th className="py-2.5 px-3">Pasien</th>
                    <th className="py-2.5 px-3">Dokter & Poli</th>
                    <th className="py-2.5 px-3">Jadwal</th>
                    <th className="py-2.5 px-3">Pembayaran</th>
                    <th className="py-2.5 px-3">Status</th>
                    {!isReadOnlyKasir && <th className="py-2.5 pl-3 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredAppointments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isReadOnlyKasir ? 6 : 7}
                        className="py-8 text-center text-xs text-slate-500"
                      >
                        Tidak ada jadwal janji temu yang sesuai pencarian atau filter.
                      </td>
                    </tr>
                  ) : (
                    filteredAppointments.map((apt) => (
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
                          <div className="flex items-center gap-2.5">
                            <DoctorAvatar
                              name={apt.doctors?.full_name || ''}
                              gender={apt.doctors?.gender}
                              size={34}
                            />
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-800 truncate">
                                {apt.doctors?.full_name || '-'}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {apt.treatments?.name || '-'} &bull; {apt.rooms?.name || '-'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 tabular-nums">
                          <div className="font-semibold text-slate-800">
                            {formatTanggalID(apt.appointment_date)}
                          </div>
                          <div className="text-[11px] text-slate-500">{apt.appointment_time} WIB</div>
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={apt.payment_status} />
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={apt.status} />
                        </td>
                        {!isReadOnlyKasir && (
                          <td className="py-3 pl-3 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <select
                                aria-label={`Ubah status ${apt.booking_code}`}
                                value={apt.status}
                                onChange={(e) => handleStatusChange(apt, e.target.value)}
                                className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-blue-400 cursor-pointer"
                              >
                                <option value="Menunggu">Menunggu</option>
                                <option value="Terkonfirmasi">Konfirmasi</option>
                                <option value="Selesai">Selesaikan</option>
                                <option value="Dibatalkan">Batalkan</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(apt)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEF6FF] hover:bg-blue-100 text-blue-700 font-semibold transition-colors cursor-pointer"
                                aria-label={`Edit ${apt.booking_code}`}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(apt)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FDECEC] hover:bg-rose-100 text-rose-700 font-semibold transition-colors cursor-pointer"
                                aria-label={`Hapus ${apt.booking_code}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Hapus
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Kolom Kanan: Kalender Jadwal Klinik & Permintaan Terbaru */}
        <div className="xl:col-span-4 space-y-5">
          <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">Kalender Jadwal Klinik</h2>
              <span className="text-[11px] font-semibold text-blue-600">Des 2026</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {calendarDays.map((day) => {
                const count = data.appointments.filter(
                  (a) => a.appointment_date === day.iso
                ).length;
                const active = selectedDay === day.iso;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => setSelectedDay(day.iso)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#EEF6FF] border-blue-300 text-blue-800 shadow-xs'
                        : 'bg-slate-50/70 border-[#EEF2F6] text-slate-700 hover:bg-white'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase text-slate-400">{day.label}</div>
                    <div className="text-xs font-bold mt-0.5">{day.date}</div>
                    <div className="text-[10px] font-semibold mt-1 text-blue-600 tabular-nums">
                      {count} jadwal
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">Permintaan Janji Temu Terbaru</h2>
              <CalendarCheck2 className="w-4 h-4 text-blue-600" />
            </div>
            {recentRequests.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                Semua permintaan janji temu telah diproses.
              </p>
            ) : (
              <AnimatedList className="space-y-2.5">
                {recentRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3 rounded-xl bg-slate-50/80 border border-[#EEF2F6] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {req.patients?.full_name || 'Pasien'} ({req.booking_code})
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {req.treatments?.name || '-'} &bull; {req.appointment_time} WIB
                      </p>
                    </div>
                    {!isReadOnlyKasir && (
                      <button
                        type="button"
                        onClick={() => handleStatusChange(req, 'Terkonfirmasi')}
                        className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                      >
                        Konfirmasi
                      </button>
                    )}
                  </div>
                ))}
              </AnimatedList>
            )}
          </div>
        </div>
      </div>

      {/* Grafik Bawah */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-surface p-5">
          <h2 className="text-base font-bold text-slate-900">Tren Janji Temu Harian</h2>
          <p className="text-xs text-slate-500 mb-3">Volume pendaftaran janji temu harian klinik</p>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={DAILY_TREND} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="tgl" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="total"
                  name="Janji Temu"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#2563EB' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 card-surface p-5">
          <h2 className="text-base font-bold text-slate-900">Status Pembayaran Janji Temu</h2>
          <p className="text-xs text-slate-500 mb-2">Proporsi pelunasan tagihan</p>
          <div className="relative h-[170px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentChartData} dataKey="value" innerRadius={48} outerRadius={68} paddingAngle={3}>
                  {paymentChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] text-slate-400 font-semibold">Total</span>
              <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                {data.appointments.length}
              </span>
            </div>
          </div>
          <div className="space-y-1.5 mt-2">
            {paymentChartData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-bold text-slate-800 tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Tambah / Edit Janji Temu */}
      <ModalDialog
        open={modalOpen}
        onClose={closeFormModal}
        title={editingAppointment ? 'Edit Janji Temu' : 'Buat Janji Temu Baru'}
        subtitle={
          editingAppointment
            ? `Perbarui jadwal dan detail kunjungan (${editingAppointment.booking_code})`
            : 'Otomatis membuat tagihan kasir berstatus Menunggu'
        }
      >
        <form onSubmit={handleFormSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Pasien</label>
            <select
              value={form.patient_id}
              onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white"
              required
            >
              {data.patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name} ({p.rm_number})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Dokter Pemeriksa</label>
              <select
                value={form.doctor_id}
                onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white"
                required
              >
                {data.doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Ruang & Poli</label>
              <select
                value={form.room_id}
                onChange={(e) => setForm({ ...form, room_id: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white"
                required
              >
                {data.rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.floor})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Layanan / Tindakan</label>
              <select
                value={form.treatment_id}
                onChange={(e) => setForm({ ...form, treatment_id: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white"
                required
              >
                {data.treatments.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({formatRupiah(t.price)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Metode Pembayaran
                {editingAppointment?.payment_status === 'Lunas' && (
                  <span className="ml-1 text-[10px] font-normal text-emerald-600">(Sudah Lunas)</span>
                )}
              </label>
              <select
                value={form.payment_method}
                disabled={editingAppointment?.payment_status === 'Lunas'}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <option value="QRIS">QRIS</option>
                <option value="Transfer Bank">Transfer Bank</option>
                <option value="Tunai">Tunai</option>
                <option value="Asuransi">Asuransi</option>
              </select>
            </div>
          </div>
          <div className={`grid ${editingAppointment ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'} gap-3`}>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tanggal Kunjungan</label>
              <input
                type="date"
                value={form.appointment_date}
                onChange={(e) => setForm({ ...form, appointment_date: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jam</label>
              <input
                type="time"
                value={form.appointment_time}
                onChange={(e) => setForm({ ...form, appointment_time: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
            {editingAppointment && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status Kunjungan</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Menunggu">Menunggu</option>
                  <option value="Terkonfirmasi">Terkonfirmasi</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Dibatalkan">Dibatalkan</option>
                </select>
              </div>
            )}
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Keluhan / Catatan</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Contoh: Kontrol rutin tekanan darah..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeFormModal}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Menyimpan...'
                : editingAppointment
                ? 'Simpan Perubahan'
                : 'Simpan Janji Temu'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Hapus Janji Temu"
        itemName={
          deleteTarget
            ? `${deleteTarget.booking_code} — ${deleteTarget.patients?.full_name || 'Pasien'}`
            : ''
        }
        description="Jadwal janji temu akan dihapus permanen. Riwayat tagihan terkait tetap aman tersimpan di kasir."
      />
    </div>
  );
}
