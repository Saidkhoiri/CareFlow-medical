import React, { useMemo, useState } from 'react';
import { Activity, Pencil, Plus, Star, Stethoscope, Trash2, UserRoundCheck } from 'lucide-react';
import { DoctorAvatar } from '../components/DoctorAvatar';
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
import {
  ConfirmDeleteModal,
  FilterTabBar,
  KpiCard,
  ModalDialog,
  TableSkeleton,
} from '../components/ui/CommonUi';
import { clinicService } from '../services/clinicService';

const KONSULTASI_BULANAN = [
  { minggu: 'Mgg 1', sesi: 68 },
  { minggu: 'Mgg 2', sesi: 82 },
  { minggu: 'Mgg 3', sesi: 76 },
  { minggu: 'Mgg 4', sesi: 94 },
  { minggu: 'Mgg 5', sesi: 108 },
];

const inferDoctorGender = (doc) => {
  if (doc?.gender === 'female' || doc?.gender === 'male') return doc.gender;
  const clean = (doc?.full_name || '').toLowerCase();
  const femaleHints = ['nabila', 'clarissa', 'putri', 'ayu', 'siti', 'dewi', 'ratna', 'maya', 'alya'];
  return femaleHints.some((hint) => clean.includes(hint)) ? 'female' : 'male';
};

export function DoctorsPage({ data, loading, activeRole, onRefresh, notify }) {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const canManageDoctors = activeRole !== 'dokter';

  const createDefaultForm = () => ({
    full_name: '',
    gender: 'female',
    specialty: 'Dokter Umum',
    room_name: data.rooms[0]?.name || 'Poli Umum Anggrek',
    schedule: 'Senin - Jumat, 08:00 - 15:00',
    rating: 4.8,
    status: 'Tersedia',
  });

  const [form, setForm] = useState(createDefaultForm);

  const kpi = useMemo(() => {
    const total = data.doctors.length;
    const available = data.doctors.filter((d) => d.status === 'Tersedia').length;
    const busy = data.doctors.filter((d) => d.status === 'Sedang Praktik').length;
    return { total, available, busy };
  }, [data.doctors]);

  const filteredDoctors = useMemo(() => {
    return data.doctors.filter(
      (d) => statusFilter === 'Semua' || d.status === statusFilter
    );
  }, [data.doctors, statusFilter]);

  const availabilityChart = useMemo(() => {
    const available = data.doctors.filter((d) => d.status === 'Tersedia').length;
    const busy = data.doctors.filter((d) => d.status === 'Sedang Praktik').length;
    const offline = data.doctors.filter((d) => d.status === 'Offline').length;
    return [
      { name: 'Tersedia', value: available, color: '#059669' },
      { name: 'Sedang Praktik', value: busy, color: '#2563EB' },
      { name: 'Offline', value: offline, color: '#94A3B8' },
    ];
  }, [data.doctors]);

  const topRated = useMemo(
    () => [...data.doctors].sort((a, b) => Number(b.rating) - Number(a.rating)).slice(0, 4),
    [data.doctors]
  );

  const specialtyCoverage = useMemo(() => {
    const map = {};
    data.doctors.forEach((d) => {
      map[d.specialty] = (map[d.specialty] || 0) + 1;
    });
    const max = Math.max(...Object.values(map), 1);
    const colors = ['#2563EB', '#0D9488', '#7C3AED', '#D97706', '#EC4899'];
    return Object.entries(map).map(([name, count], idx) => ({
      name,
      count,
      pct: Math.round((count / max) * 100),
      color: colors[idx % colors.length],
    }));
  }, [data.doctors]);

  const openCreateModal = () => {
    setEditingDoctor(null);
    setForm(createDefaultForm());
    setModalOpen(true);
  };

  const openEditModal = (doc) => {
    setEditingDoctor(doc);
    setForm({
      full_name: doc.full_name || '',
      gender: inferDoctorGender(doc),
      specialty: doc.specialty || 'Dokter Umum',
      room_name: doc.room_name || data.rooms[0]?.name || 'Poli Umum Anggrek',
      schedule: doc.schedule || 'Senin - Jumat, 08:00 - 15:00',
      rating: Number(doc.rating) || 4.8,
      status: doc.status || 'Tersedia',
    });
    setModalOpen(true);
  };

  const closeFormModal = () => {
    setModalOpen(false);
    setEditingDoctor(null);
  };

  const handleSubmitDoctor = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingDoctor) {
        await clinicService.updateDoctor(editingDoctor.id, form);
        await onRefresh();
        notify(`Profil ${form.full_name} berhasil diperbarui.`);
      } else {
        await clinicService.createDoctor(form);
        await onRefresh();
        notify('Dokter baru berhasil ditambahkan ke jadwal klinik.');
      }
      closeFormModal();
      setForm(createDefaultForm());
    } catch (err) {
      notify(
        err.message || (editingDoctor ? 'Gagal memperbarui data dokter' : 'Gagal menambahkan dokter'),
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
      const deletedName = deleteTarget.full_name;
      await clinicService.deleteDoctor(deleteTarget);
      setDeleteTarget(null);
      await onRefresh();
      notify(`Dokter ${deletedName} berhasil dihapus dari direktori.`);
    } catch (err) {
      notify(err.message || 'Gagal menghapus data dokter', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (doctor, nextStatus) => {
    try {
      await clinicService.updateDoctorStatus(doctor, nextStatus);
      await onRefresh();
      notify(`Status ${doctor.full_name} diperbarui menjadi ${nextStatus}.`);
    } catch (err) {
      notify(err.message || 'Gagal mengubah status dokter', 'error');
    }
  };

  const statusPillStyle = (status) => {
    if (status === 'Tersedia') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (status === 'Sedang Praktik') return 'bg-blue-50 text-blue-700 border-blue-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Dokter & Medis</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pantau ketersediaan praktik dokter, spesialisasi poli, dan pembaruan status real-time.
          </p>
        </div>
        {canManageDoctors && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Tambah Dokter
          </button>
        )}
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard
          label="TOTAL DOKTER"
          value={kpi.total}
          trend="100%"
          subtitle="tenaga medis aktif"
          icon={Stethoscope}
          variant="blue"
          loading={loading}
        />
        <KpiCard
          label="TERSEDIA PRAKTIK"
          value={kpi.available}
          trend="Siap"
          subtitle="menerima pasien"
          icon={UserRoundCheck}
          variant="lavender"
          loading={loading}
        />
        <KpiCard
          label="SEDANG PRAKTIK"
          value={kpi.busy}
          trend="Aktif"
          subtitle="di ruang poli"
          icon={Activity}
          variant="mint"
          loading={loading}
        />
      </div>

      {/* Direktori + Ketersediaan & Rating */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 card-surface p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Direktori Dokter & Tenaga Medis
              </h2>
              <p className="text-xs text-slate-500">
                Ubah status praktik secara langsung untuk sinkronisasi dengan resepsionis
              </p>
            </div>
            <FilterTabBar
              tabs={['Semua', 'Tersedia', 'Sedang Praktik', 'Offline']}
              activeTab={statusFilter}
              onChange={setStatusFilter}
              layoutId="doc-filter-pill"
            />
          </div>

          {loading ? (
            <TableSkeleton rows={6} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">Dokter</th>
                    <th className="py-2.5 px-3">Spesialisasi</th>
                    <th className="py-2.5 px-3">Ruang Poli</th>
                    <th className="py-2.5 px-3">Jadwal Praktik</th>
                    <th className="py-2.5 px-3">Rating</th>
                    <th className="py-2.5 px-3 text-right">Status Praktik</th>
                    {canManageDoctors && <th className="py-2.5 pl-3 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredDoctors.length === 0 ? (
                    <tr>
                      <td
                        colSpan={canManageDoctors ? 7 : 6}
                        className="py-8 text-center text-xs text-slate-500"
                      >
                        Belum ada data dokter yang sesuai filter status.
                      </td>
                    </tr>
                  ) : (
                    filteredDoctors.map((doc) => {
                      const canEditStatus =
                        activeRole !== 'dokter' || doc.full_name.includes('Nabila Kusuma');
                      return (
                        <tr key={doc.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-2.5">
                              <DoctorAvatar
                                name={doc.full_name}
                                gender={doc.gender}
                                size={38}
                              />
                              <span className="font-semibold text-slate-900">{doc.full_name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-700 font-medium">{doc.specialty}</td>
                          <td className="py-3 px-3 text-slate-600">{doc.room_name}</td>
                          <td className="py-3 px-3 text-slate-500">{doc.schedule}</td>
                          <td className="py-3 px-3 tabular-nums">
                            <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                              {Number(doc.rating).toFixed(1)}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <select
                              aria-label={`Status ${doc.full_name}`}
                              disabled={!canEditStatus}
                              value={doc.status}
                              onChange={(e) => handleStatusChange(doc, e.target.value)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed ${statusPillStyle(
                                doc.status
                              )}`}
                            >
                              <option value="Tersedia">Tersedia</option>
                              <option value="Sedang Praktik">Sedang Praktik</option>
                              <option value="Offline">Offline</option>
                            </select>
                          </td>
                          {canManageDoctors && (
                            <td className="py-3 pl-3 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(doc)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEF6FF] hover:bg-blue-100 text-blue-700 font-semibold transition-colors cursor-pointer"
                                  aria-label={`Edit ${doc.full_name}`}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(doc)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FDECEC] hover:bg-rose-100 text-rose-700 font-semibold transition-colors cursor-pointer"
                                  aria-label={`Hapus ${doc.full_name}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Hapus
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-4 space-y-5">
          <div className="card-surface p-5">
            <h2 className="text-base font-bold text-slate-900">Ketersediaan Dokter</h2>
            <p className="text-xs text-slate-500 mb-2">Status real-time tenaga medis</p>
            <div className="relative h-[165px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={availabilityChart} dataKey="value" innerRadius={44} outerRadius={64} paddingAngle={3}>
                    {availabilityChart.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-slate-400">Total</span>
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  {data.doctors.length}
                </span>
              </div>
            </div>
            <div className="space-y-1.5 mt-1">
              {availabilityChart.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-bold text-slate-800 tabular-nums">{item.value} dokter</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5">
            <h2 className="text-base font-bold text-slate-900">Dokter Rating Tertinggi</h2>
            <p className="text-xs text-slate-500 mb-3">Berdasarkan ulasan kepuasan pasien</p>
            <div className="space-y-2.5">
              {topRated.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50/80 border border-[#EEF2F6]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <DoctorAvatar
                      name={doc.full_name}
                      gender={doc.gender}
                      size={34}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{doc.full_name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{doc.specialty}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 tabular-nums shrink-0">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    {Number(doc.rating).toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Grafik Bawah */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 card-surface p-5">
          <h2 className="text-base font-bold text-slate-900">Grafik Konsultasi Bulanan</h2>
          <p className="text-xs text-slate-500 mb-3">Total sesi konsultasi dokter per minggu</p>
          <div className="h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={KONSULTASI_BULANAN} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="docArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="minggu" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="sesi" name="Sesi Konsultasi" stroke="#2563EB" strokeWidth={2.5} fill="url(#docArea)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 card-surface p-5">
          <h2 className="text-base font-bold text-slate-900">Cakupan Spesialisasi</h2>
          <p className="text-xs text-slate-500 mb-4">Ketersediaan dokter per bidang keahlian</p>
          <div className="space-y-3.5">
            {specialtyCoverage.map((sp) => (
              <div key={sp.name}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-700">{sp.name}</span>
                  <span className="font-bold text-slate-900 tabular-nums">{sp.count} dokter</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${sp.pct}%`, backgroundColor: sp.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Tambah / Edit Dokter */}
      <ModalDialog
        open={modalOpen}
        onClose={closeFormModal}
        title={editingDoctor ? 'Edit Profil Dokter' : 'Tambah Dokter / Tenaga Medis'}
        subtitle={
          editingDoctor
            ? 'Perbarui data dokter, jenis kelamin avatar, jadwal, dan status praktik'
            : 'Tambahkan profil dokter baru ke direktori klinik'
        }
      >
        <form onSubmit={handleSubmitDoctor} className="space-y-3.5 text-xs">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#EEF6FF]/70 border border-blue-100">
            <DoctorAvatar
              name={form.full_name || 'Dokter'}
              gender={form.gender}
              size={46}
            />
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">
                {form.full_name || 'Pratinjau Avatar Dokter'}
              </p>
              <p className="text-[11px] text-slate-500">
                Avatar otomatis menyesuaikan pilihan jenis kelamin ({form.gender === 'female' ? 'Perempuan' : 'Laki-laki'})
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap &amp; Gelar</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Contoh: dr. Nabila Putri, Sp.A"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="female">Perempuan</option>
                <option value="male">Laki-laki</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Spesialisasi</label>
              <input
                type="text"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Ruang Poli</label>
              <select
                value={form.room_name}
                onChange={(e) => setForm({ ...form, room_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                {form.room_name && !data.rooms.some((r) => r.name === form.room_name) && (
                  <option value={form.room_name}>{form.room_name}</option>
                )}
                {data.rooms.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-1">
              <label className="block font-semibold text-slate-700 mb-1">Rating</label>
              <input
                type="number"
                min={1}
                max={5}
                step={0.1}
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Jadwal Praktik</label>
              <input
                type="text"
                value={form.schedule}
                onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Status Praktik</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Tersedia">Tersedia</option>
              <option value="Sedang Praktik">Sedang Praktik</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeFormModal}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting
                ? 'Menyimpan...'
                : editingDoctor
                ? 'Simpan Perubahan'
                : 'Simpan Dokter'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Hapus Data Dokter"
        itemName={deleteTarget?.full_name}
        description="Profil dokter dan seluruh janji temu yang terhubung dengan dokter ini akan ikut terhapus."
      />
    </div>
  );
}