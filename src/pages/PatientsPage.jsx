import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  FileHeart,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ConfirmDeleteModal,
  FilterTabBar,
  KpiCard,
  ModalDialog,
  PatientAvatar,
  StatusBadge,
  TableSkeleton,
} from '../components/ui/CommonUi';
import { clinicService } from '../services/clinicService';
import { formatTanggalID } from '../utils/formatters';

export function PatientsPage({ data, loading, activeRole, onRefresh, notify }) {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Drawer Rekam Medis
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [savingRecord, setSavingRecord] = useState(false);

  const createDefaultPatientForm = () => ({
    full_name: '',
    email: '',
    phone: '',
    age: 30,
    gender: 'Perempuan',
    blood_type: 'O',
    allergies: 'Tidak ada',
    next_visit: '2026-12-10',
    status: 'Pasien Baru',
  });

  const [patientForm, setPatientForm] = useState(createDefaultPatientForm);

  const [recordForm, setRecordForm] = useState({
    doctor_name: data.doctors[0]?.full_name || 'dr. Raka Pratama, Sp.PD',
    visit_date: '2026-12-01',
    blood_pressure: '120/80 mmHg',
    weight_kg: 60,
    temperature_c: 36.5,
    diagnosis: '',
    prescription: '',
  });

  const kpi = useMemo(() => {
    const total = data.patients.length;
    const verified = data.patients.filter((p) => p.status === 'Terverifikasi').length;
    const newPatients = data.patients.filter((p) => p.status === 'Pasien Baru').length;
    const routineControl = data.patients.filter((p) => Boolean(p.next_visit)).length;
    return { total, verified, newPatients, routineControl };
  }, [data.patients]);

  const filteredPatients = useMemo(() => {
    return data.patients.filter((p) => {
      const matchTab = statusFilter === 'Semua' || p.status === statusFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.full_name?.toLowerCase().includes(q) ||
        p.rm_number?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [data.patients, statusFilter, searchTerm]);

  const openMedicalDrawer = async (patient) => {
    setSelectedPatient(patient);
    setRecordForm({
      doctor_name:
        activeRole === 'dokter'
          ? 'drg. Nabila Kusuma'
          : data.doctors[0]?.full_name || 'dr. Raka Pratama, Sp.PD',
      visit_date: '2026-12-01',
      blood_pressure: '120/80 mmHg',
      weight_kg: 60,
      temperature_c: 36.5,
      diagnosis: '',
      prescription: '',
    });
    try {
      setLoadingRecords(true);
      const list = await clinicService.getMedicalRecordsByPatient(patient.id);
      setRecords(list);
    } catch (err) {
      notify(err.message || 'Gagal memuat rekam medis', 'error');
    } finally {
      setLoadingRecords(false);
    }
  };

  const openCreateModal = () => {
    setEditingPatient(null);
    setPatientForm(createDefaultPatientForm());
    setModalOpen(true);
  };

  const openEditModal = (patient) => {
    setEditingPatient(patient);
    setPatientForm({
      full_name: patient.full_name || '',
      email: patient.email || '',
      phone: patient.phone || '',
      age: Number(patient.age) || 25,
      gender: patient.gender || 'Perempuan',
      blood_type: patient.blood_type || 'O',
      allergies: patient.allergies || 'Tidak ada',
      next_visit: patient.next_visit || '',
      status: patient.status || 'Pasien Baru',
    });
    setModalOpen(true);
  };

  const closePatientModal = () => {
    setModalOpen(false);
    setEditingPatient(null);
  };

  const handleSubmitPatient = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingPatient) {
        const updated = await clinicService.updatePatient(editingPatient.id, patientForm);
        if (selectedPatient?.id === editingPatient.id && updated) {
          setSelectedPatient(updated);
        }
        await onRefresh();
        notify(`Data pasien ${patientForm.full_name} berhasil diperbarui.`);
      } else {
        await clinicService.createPatient(patientForm);
        await onRefresh();
        notify('Pasien baru berhasil didaftarkan.');
      }
      closePatientModal();
      setPatientForm(createDefaultPatientForm());
    } catch (err) {
      notify(
        err.message || (editingPatient ? 'Gagal memperbarui data pasien' : 'Gagal mendaftarkan pasien'),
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
      const deletedId = deleteTarget.id;
      await clinicService.deletePatient(deleteTarget);
      if (selectedPatient?.id === deletedId) {
        setSelectedPatient(null);
        setRecords([]);
      }
      setDeleteTarget(null);
      await onRefresh();
      notify(`Data pasien ${deletedName} berhasil dihapus.`);
    } catch (err) {
      notify(err.message || 'Gagal menghapus data pasien', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveMedicalRecord = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return;
    try {
      setSavingRecord(true);
      const created = await clinicService.createMedicalRecord(
        { ...recordForm, patient_id: selectedPatient.id },
        selectedPatient.full_name
      );
      setRecords((prev) => [created, ...prev]);
      setRecordForm((prev) => ({ ...prev, diagnosis: '', prescription: '' }));
      await onRefresh();
      notify(`Catatan rekam medis untuk ${selectedPatient.full_name} berhasil disimpan.`);
    } catch (err) {
      notify(err.message || 'Gagal menyimpan rekam medis', 'error');
    } finally {
      setSavingRecord(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Data Pasien</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Direktori pasien terintegrasi nomor rekam medis (RM) dan riwayat pemeriksaan klinis.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm shadow-blue-500/20 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Tambah Pasien
        </button>
      </div>

      {/* 4 KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="TOTAL PASIEN"
          value={kpi.total}
          trend="14,2%"
          subtitle="terdaftar di klinik"
          icon={Users}
          variant="blue"
          loading={loading}
        />
        <KpiCard
          label="DATA TERVERIFIKASI"
          value={kpi.verified}
          trend="92%"
          subtitle="identitas lengkap"
          icon={ShieldCheck}
          variant="mint"
          loading={loading}
        />
        <KpiCard
          label="PASIEN BARU BULAN INI"
          value={kpi.newPatients}
          trend="18,5%"
          subtitle="registrasi baru"
          icon={UserPlus}
          variant="lavender"
          loading={loading}
        />
        <KpiCard
          label="PASIEN KONTROL RUTIN"
          value={kpi.routineControl}
          trend="7,8%"
          subtitle="memiliki jadwal kontrol"
          icon={FileHeart}
          variant="peach"
          loading={loading}
        />
      </div>

      {/* Tabel Direktori Pasien */}
      <div className="card-surface p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Direktori Pasien</h2>
            <p className="text-xs text-slate-500">Klik &ldquo;Rekam Medis&rdquo; untuk melihat atau menambah catatan pemeriksaan</p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari No. RM, nama pasien, telepon..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-blue-400"
            />
          </div>
        </div>

        <div className="mb-4">
          <FilterTabBar
            tabs={['Semua', 'Terverifikasi', 'Pasien Baru', 'Butuh Review']}
            activeTab={statusFilter}
            onChange={setStatusFilter}
            layoutId="patient-filter-pill"
          />
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[880px]">
                <thead>
                  <tr className="border-b border-[#EEF2F6] text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">No. RM</th>
                    <th className="py-2.5 px-3">Nama & Avatar</th>
                    <th className="py-2.5 px-3">Kontak</th>
                    <th className="py-2.5 px-3">Usia & Gol. Darah</th>
                    <th className="py-2.5 px-3">Kunjungan Berikutnya</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredPatients.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-xs text-slate-500">
                        Tidak ada data pasien yang sesuai pencarian atau filter.
                      </td>
                    </tr>
                  ) : (
                    filteredPatients.map((patient) => (
                      <tr key={patient.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pr-3 font-bold text-blue-600 tabular-nums">
                          {patient.rm_number}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <PatientAvatar name={patient.full_name} size="sm" />
                            <div>
                              <div className="font-semibold text-slate-900">{patient.full_name}</div>
                              <div className="text-[11px] text-slate-400">
                                Alergi: {patient.allergies || 'Tidak ada'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-medium text-slate-800 tabular-nums">{patient.phone}</div>
                          <div className="text-[11px] text-slate-400">{patient.email || '-'}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-slate-800 tabular-nums">
                            {patient.age} thn
                          </span>{' '}
                          <span className="text-slate-400">&bull;</span>{' '}
                          <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-bold text-[11px]">
                            Gol. {patient.blood_type}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-700 tabular-nums">
                          {patient.next_visit ? formatTanggalID(patient.next_visit) : '-'}
                        </td>
                        <td className="py-3 px-3">
                          <StatusBadge status={patient.status} />
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openMedicalDrawer(patient)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#E8F8F0] hover:bg-emerald-100 text-emerald-700 font-semibold transition-colors cursor-pointer"
                            >
                              <ClipboardList className="w-3.5 h-3.5" />
                              Rekam Medis
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(patient)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EEF6FF] hover:bg-blue-100 text-blue-700 font-semibold transition-colors cursor-pointer"
                              aria-label={`Edit ${patient.full_name}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(patient)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FDECEC] hover:bg-rose-100 text-rose-700 font-semibold transition-colors cursor-pointer"
                              aria-label={`Hapus ${patient.full_name}`}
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

      {/* Modal Tambah / Edit Pasien */}
      <ModalDialog
        open={modalOpen}
        onClose={closePatientModal}
        title={editingPatient ? 'Edit Data Pasien' : 'Registrasi Pasien Baru'}
        subtitle={
          editingPatient
            ? `Perbarui profil pasien (${editingPatient.rm_number})`
            : 'Nomor Rekam Medis (RM) akan dibuat otomatis'
        }
      >
        <form onSubmit={handleSubmitPatient} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={patientForm.full_name}
                onChange={(e) => setPatientForm({ ...patientForm, full_name: e.target.value })}
                placeholder="Contoh: Ratna Sari Dewi"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nomor Telepon</label>
              <input
                type="text"
                value={patientForm.phone}
                onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                placeholder="0812-xxxx-xxxx"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Usia</label>
              <input
                type="number"
                min={0}
                value={patientForm.age}
                onChange={(e) => setPatientForm({ ...patientForm, age: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
              <select
                value={patientForm.gender}
                onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option value="Perempuan">Perempuan</option>
                <option value="Laki-laki">Laki-laki</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Gol. Darah</label>
              <select
                value={patientForm.blood_type}
                onChange={(e) => setPatientForm({ ...patientForm, blood_type: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option value="O">O</option>
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="AB">AB</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={patientForm.email}
                onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                placeholder="pasien@email.id"
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Riwayat Alergi</label>
              <input
                type="text"
                value={patientForm.allergies}
                onChange={(e) => setPatientForm({ ...patientForm, allergies: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Kunjungan Berikutnya</label>
              <input
                type="date"
                value={patientForm.next_visit}
                onChange={(e) => setPatientForm({ ...patientForm, next_visit: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status Verifikasi</label>
              <select
                value={patientForm.status}
                onChange={(e) => setPatientForm({ ...patientForm, status: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200"
              >
                <option value="Pasien Baru">Pasien Baru</option>
                <option value="Terverifikasi">Terverifikasi</option>
                <option value="Butuh Review">Butuh Review</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closePatientModal}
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
                : editingPatient
                ? 'Simpan Perubahan'
                : 'Daftarkan Pasien'}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Hapus Data Pasien"
        itemName={
          deleteTarget ? `${deleteTarget.full_name} (${deleteTarget.rm_number})` : ''
        }
        description="Seluruh catatan rekam medis dan janji temu yang terkait dengan pasien ini juga akan terhapus."
      />

      {/* Slide-Over Drawer Rekam Medis */}
      <AnimatePresence>
        {selectedPatient && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPatient(null)}
              className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl border-l border-[#EEF2F6] flex flex-col"
            >
              <div className="px-6 py-4 border-b border-[#EEF2F6] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <PatientAvatar name={selectedPatient.full_name} size="lg" />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 truncate">
                      Rekam Medis — {selectedPatient.full_name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedPatient.rm_number} &bull; {selectedPatient.age} thn &bull; Gol.{' '}
                      {selectedPatient.blood_type} &bull; Alergi: {selectedPatient.allergies}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPatient(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Form Tambah Catatan Pemeriksaan */}
                <form
                  onSubmit={handleSaveMedicalRecord}
                  className="p-4 rounded-2xl bg-[#EEF6FF]/60 border border-blue-100 space-y-3 text-xs"
                >
                  <p className="text-xs font-bold text-blue-800">
                    + Tambah Catatan Pemeriksaan Baru
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Dokter</label>
                      <select
                        value={recordForm.doctor_name}
                        onChange={(e) => setRecordForm({ ...recordForm, doctor_name: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                      >
                        {data.doctors.map((d) => (
                          <option key={d.id} value={d.full_name}>
                            {d.full_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Tanggal Periksa</label>
                      <input
                        type="date"
                        value={recordForm.visit_date}
                        onChange={(e) => setRecordForm({ ...recordForm, visit_date: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                        required
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Tekanan Darah</label>
                      <input
                        type="text"
                        value={recordForm.blood_pressure}
                        onChange={(e) =>
                          setRecordForm({ ...recordForm, blood_pressure: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Berat (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={recordForm.weight_kg}
                        onChange={(e) =>
                          setRecordForm({ ...recordForm, weight_kg: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Suhu (°C)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={recordForm.temperature_c}
                        onChange={(e) =>
                          setRecordForm({ ...recordForm, temperature_c: Number(e.target.value) })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Diagnosis Klinis</label>
                    <input
                      type="text"
                      value={recordForm.diagnosis}
                      onChange={(e) => setRecordForm({ ...recordForm, diagnosis: e.target.value })}
                      placeholder="Contoh: Rinitis Alergi Ringan"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Resep & Tindakan</label>
                    <textarea
                      rows={2}
                      value={recordForm.prescription}
                      onChange={(e) => setRecordForm({ ...recordForm, prescription: e.target.value })}
                      placeholder="Contoh: Cetirizine 10mg 1x1 malam hari..."
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                      required
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingRecord}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-60"
                    >
                      {savingRecord ? 'Menyimpan...' : 'Simpan Rekam Medis'}
                    </button>
                  </div>
                </form>

                {/* Riwayat Kunjungan */}
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-3">
                    Riwayat Pemeriksaan Sebelumnya
                  </h4>
                  {loadingRecords ? (
                    <TableSkeleton rows={3} />
                  ) : records.length === 0 ? (
                    <div className="p-6 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
                      Belum ada riwayat catatan medis untuk pasien ini.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {records.map((rec) => (
                        <div
                          key={rec.id}
                          className="p-4 rounded-2xl border border-[#EEF2F6] bg-slate-50/70 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">
                              {rec.diagnosis}
                            </span>
                            <span className="text-[11px] font-semibold text-blue-600 tabular-nums">
                              {formatTanggalID(rec.visit_date)}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Pemeriksa: <strong>{rec.doctor_name}</strong>
                          </p>
                          <div className="flex flex-wrap gap-2 text-[11px] tabular-nums">
                            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                              TD: {rec.blood_pressure}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                              BB: {rec.weight_kg} kg
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
                              Suhu: {rec.temperature_c} °C
                            </span>
                          </div>
                          <div className="pt-1 border-t border-slate-200/70 text-xs text-slate-700">
                            <span className="font-semibold text-slate-500">Resep: </span>
                            {rec.prescription}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
