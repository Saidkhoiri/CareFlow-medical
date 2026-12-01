import React, { useMemo, useState } from 'react';
import {
  BadgePercent,
  CheckCircle2,
  Pencil,
  Plus,
  Sparkles,
  Stethoscope,
  Trash2,
  Wallet,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  ConfirmDeleteModal,
  FilterTabBar,
  KpiCard,
  ModalDialog,
  StatusBadge,
  TableSkeleton,
} from '../components/ui/CommonUi';
import { SpotlightCard } from '../components/reactbits/Animations';
import { clinicService } from '../services/clinicService';
import { formatRupiah } from '../utils/formatters';

const CATEGORY_COLORS = ['#2563EB', '#0D9488', '#7C3AED', '#D97706', '#EC4899'];

export function TreatmentsPage({ data, loading, onRefresh, notify }) {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTreatment, setEditingTreatment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const createDefaultForm = () => ({
    name: '',
    category: 'Poli Umum',
    duration_minutes: 30,
    price: 250000,
    status: 'Aktif',
  });

  const [form, setForm] = useState(createDefaultForm);

  const kpi = useMemo(() => {
    const total = data.treatments.length;
    const activeCount = data.treatments.filter((t) => t.status === 'Aktif').length;
    const promoCount = data.treatments.filter((t) => t.status === 'Promo').length;
    const avgPrice =
      total > 0
        ? Math.round(
            data.treatments.reduce((sum, t) => sum + Number(t.price || 0), 0) / total
          )
        : 0;
    return { total, activeCount, promoCount, avgPrice };
  }, [data.treatments]);

  const filteredTreatments = useMemo(() => {
    return data.treatments.filter(
      (t) => statusFilter === 'Semua' || t.status === statusFilter
    );
  }, [data.treatments, statusFilter]);

  const categoryBreakdown = useMemo(() => {
    const map = {};
    data.treatments.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + 1;
    });
    return Object.entries(map).map(([name, value], idx) => ({
      name,
      value,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
    }));
  }, [data.treatments]);

  const topTreatments = useMemo(
    () =>
      [...data.treatments]
        .sort((a, b) => Number(b.total_patients || 0) - Number(a.total_patients || 0))
        .slice(0, 5),
    [data.treatments]
  );

  const promoPackages = useMemo(
    () => data.treatments.filter((t) => t.status === 'Promo').slice(0, 3),
    [data.treatments]
  );

  const openCreateModal = () => {
    setEditingTreatment(null);
    setForm(createDefaultForm());
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingTreatment(item);
    setForm({
      name: item.name || '',
      category: item.category || 'Poli Umum',
      duration_minutes: Number(item.duration_minutes) || 30,
      price: Number(item.price) || 150000,
      status: item.status || 'Aktif',
    });
    setModalOpen(true);
  };

  const closeFormModal = () => {
    setModalOpen(false);
    setEditingTreatment(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingTreatment) {
        await clinicService.updateTreatment(editingTreatment.id, form);
        await onRefresh();
        notify(`Layanan "${form.name}" berhasil diperbarui.`);
      } else {
        await clinicService.createTreatment(form);
        await onRefresh();
        notify('Layanan medis baru berhasil ditambahkan ke katalog.');
      }
      closeFormModal();
      setForm(createDefaultForm());
    } catch (err) {
      notify(
        err.message || (editingTreatment ? 'Gagal memperbarui layanan' : 'Gagal menambah layanan'),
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
      const deletedName = deleteTarget.name;
      await clinicService.deleteTreatment(deleteTarget);
      setDeleteTarget(null);
      await onRefresh();
      notify(`Layanan "${deletedName}" berhasil dihapus dari katalog.`);
    } catch (err) {
      notify(err.message || 'Gagal menghapus layanan medis', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Layanan & Tindakan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Atur katalog tindakan medis, tarif poli, durasi konsultasi, dan paket promo klinik.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Tambah Layanan
        </button>
      </div>

      {/* 4 KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="TOTAL LAYANAN"
          value={kpi.total}
          trend="6,0%"
          subtitle="katalog tersedia"
          icon={Stethoscope}
          variant="blue"
          loading={loading}
        />
        <KpiCard
          label="LAYANAN AKTIF"
          value={kpi.activeCount}
          trend="100%"
          subtitle="siap dijadwalkan"
          icon={CheckCircle2}
          variant="mint"
          loading={loading}
        />
        <KpiCard
          label="RATA-RATA TARIF"
          value={kpi.avgPrice}
          prefix="Rp "
          trend="4,2%"
          subtitle="per tindakan"
          icon={Wallet}
          variant="lavender"
          loading={loading}
        />
        <KpiCard
          label="PAKET PROMO"
          value={kpi.promoCount}
          trend="25%"
          subtitle="program unggulan"
          icon={BadgePercent}
          variant="peach"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Katalog Layanan */}
        <div className="xl:col-span-8 card-surface p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Katalog Layanan Medis</h2>
              <p className="text-xs text-slate-500">Daftar tarif resmi CareFlow Medical</p>
            </div>
            <FilterTabBar
              tabs={['Semua', 'Aktif', 'Promo', 'Arsip']}
              activeTab={statusFilter}
              onChange={setStatusFilter}
              layoutId="treat-filter-pill"
            />
          </div>

          {loading ? (
            <TableSkeleton rows={6} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">Kode</th>
                    <th className="py-2.5 px-3">Nama Layanan & Poli</th>
                    <th className="py-2.5 px-3">Durasi</th>
                    <th className="py-2.5 px-3">Tarif (Rp)</th>
                    <th className="py-2.5 px-3">Total Pasien</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                    <th className="py-2.5 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredTreatments.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-xs text-slate-500">
                        Belum ada layanan medis yang sesuai filter status.
                      </td>
                    </tr>
                  ) : (
                    filteredTreatments.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pr-3 font-bold text-blue-600 tabular-nums">
                          {item.code}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-slate-900">{item.name}</div>
                          <div className="text-[11px] text-slate-500">{item.category}</div>
                        </td>
                        <td className="py-3 px-3 text-slate-600 tabular-nums">
                          {item.duration_minutes} menit
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-800 tabular-nums">
                          {formatRupiah(item.price)}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700 tabular-nums">
                          {item.total_patients} pasien
                        </td>
                        <td className="py-3 px-3 text-right">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEF6FF] hover:bg-blue-100 text-blue-700 font-semibold transition-colors cursor-pointer"
                              aria-label={`Edit ${item.name}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FDECEC] hover:bg-rose-100 text-rose-700 font-semibold transition-colors cursor-pointer"
                              aria-label={`Hapus ${item.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Kolom Kanan */}
        <div className="xl:col-span-4 space-y-5">
          <div className="card-surface p-5">
            <h2 className="text-base font-bold text-slate-900">Kategori Layanan</h2>
            <p className="text-xs text-slate-500 mb-2">Sebaran unit poli klinik</p>
            <div className="relative h-[165px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryBreakdown} dataKey="value" innerRadius={44} outerRadius={64} paddingAngle={3}>
                    {categoryBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-slate-400">Layanan</span>
                <span className="text-lg font-extrabold text-slate-900 tabular-nums">
                  {data.treatments.length}
                </span>
              </div>
            </div>
            <div className="space-y-1.5 mt-1">
              {categoryBreakdown.map((c) => (
                <div key={c.name} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                    {c.name}
                  </span>
                  <span className="font-bold text-slate-800 tabular-nums">{c.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5">
            <h2 className="text-base font-bold text-slate-900">Layanan Paling Diminati</h2>
            <p className="text-xs text-slate-500 mb-3">Berdasarkan jumlah kunjungan pasien</p>
            <div className="space-y-3">
              {topTreatments.map((t, idx) => {
                const max = topTreatments[0]?.total_patients || 1;
                const widthPct = Math.round((Number(t.total_patients || 0) / max) * 100);
                return (
                  <div key={t.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-700 truncate pr-2">{t.name}</span>
                      <span className="font-bold text-slate-900 tabular-nums shrink-0">
                        {t.total_patients}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Paket Kesehatan Unggulan (SpotlightCards) */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-violet-600" />
          <h2 className="text-base font-bold text-slate-900">Paket Kesehatan Unggulan</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {promoPackages.map((pkg, idx) => {
            const bgClasses = [
              'bg-gradient-to-br from-[#EEF6FF] to-white dark:from-blue-500/15 dark:to-[#111C2E] border-blue-100 dark:border-blue-500/25',
              'bg-gradient-to-br from-[#F3EFFE] to-white dark:from-violet-500/15 dark:to-[#111C2E] border-violet-100 dark:border-violet-500/25',
              'bg-gradient-to-br from-[#E8F8F0] to-white dark:from-emerald-500/15 dark:to-[#111C2E] border-emerald-100 dark:border-emerald-500/25',
            ];
            return (
              <SpotlightCard
                key={pkg.id}
                className={`rounded-2xl border p-5 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.04)] ${
                  bgClasses[idx % bgClasses.length]
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700">
                    {pkg.category}
                  </span>
                  <StatusBadge status={pkg.status} />
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900">{pkg.name}</h3>
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="text-lg font-extrabold text-blue-700 tabular-nums">
                    {formatRupiah(pkg.price)}
                  </span>
                  <span className="text-xs text-slate-500 tabular-nums">
                    Durasi {pkg.duration_minutes} menit
                  </span>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>

      {/* Modal Tambah / Edit Layanan */}
      <ModalDialog
        open={modalOpen}
        onClose={closeFormModal}
        title={editingTreatment ? 'Edit Layanan Medis' : 'Tambah Layanan Medis Baru'}
        subtitle={
          editingTreatment
            ? `Perbarui detail dan tarif layanan (${editingTreatment.code})`
            : 'Simpan tindakan atau paket pemeriksaan baru ke database'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Nama Layanan / Tindakan</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Contoh: Pemeriksaan USG Kehamilan 4D"
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kategori Poli</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="Poli Umum">Poli Umum</option>
                <option value="Poli Gigi">Poli Gigi</option>
                <option value="Estetika & Kulit">Estetika & Kulit</option>
                <option value="Poli Anak">Poli Anak</option>
                <option value="Laboratorium">Laboratorium</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="Aktif">Aktif</option>
                <option value="Promo">Promo</option>
                <option value="Arsip">Arsip</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Durasi (Menit)</label>
              <input
                type="number"
                min={5}
                value={form.duration_minutes}
                onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Tarif (Rp)</label>
              <input
                type="number"
                min={10000}
                step={5000}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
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
                : editingTreatment
                ? 'Simpan Perubahan'
                : 'Simpan Layanan'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Hapus Layanan Medis"
        itemName={deleteTarget ? `${deleteTarget.name} (${deleteTarget.code})` : ''}
        description="Layanan ini akan dihapus dari katalog beserta janji temu yang menggunakan layanan ini."
      />
    </div>
  );
}
