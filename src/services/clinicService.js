import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  DEMO_PATIENTS,
  DEMO_DOCTORS,
  DEMO_ROOMS,
  DEMO_TREATMENTS,
  DEMO_APPOINTMENTS,
  DEMO_MEDICAL_RECORDS,
  DEMO_TRANSACTIONS,
  DEMO_ACTIVITY_LOGS,
} from '../data/demoSeedData';
import { formatRupiah } from '../utils/formatters';

const OFFLINE_STORAGE_KEY = 'careflow_offline_db_v1';

const clone = (val) => JSON.parse(JSON.stringify(val));

const resolveId = (entityOrId) =>
  typeof entityOrId === 'object' && entityOrId !== null ? entityOrId.id : entityOrId;

function removeOfflineAppointments(db, predicate) {
  const removedIds = new Set(db.appointments.filter(predicate).map((apt) => apt.id));
  if (removedIds.size === 0) return;
  db.appointments = db.appointments.filter((apt) => !removedIds.has(apt.id));
  db.transactions = db.transactions.map((tx) =>
    tx.appointment_id && removedIds.has(tx.appointment_id)
      ? { ...tx, appointment_id: null }
      : tx
  );
}

function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getDefaultOfflineDb() {
  return {
    patients: clone(DEMO_PATIENTS),
    doctors: clone(DEMO_DOCTORS),
    rooms: clone(DEMO_ROOMS),
    treatments: clone(DEMO_TREATMENTS),
    appointments: clone(DEMO_APPOINTMENTS),
    medical_records: clone(DEMO_MEDICAL_RECORDS),
    transactions: clone(DEMO_TRANSACTIONS),
    activity_logs: clone(DEMO_ACTIVITY_LOGS),
  };
}

function readOfflineDb() {
  try {
    const raw = localStorage.getItem(OFFLINE_STORAGE_KEY);
    if (!raw) {
      const initial = getDefaultOfflineDb();
      localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.doctors)) {
      const demoGenderMap = new Map(DEMO_DOCTORS.map((d) => [d.id, d.gender]));
      parsed.doctors = parsed.doctors.map((d) =>
        d.gender ? d : { ...d, gender: demoGenderMap.get(d.id) || d.gender }
      );
    }
    return parsed;
  } catch {
    return getDefaultOfflineDb();
  }
}

function writeOfflineDb(db) {
  try {
    localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Abaikan jika penyimpanan penuh
  }
}

function hydrateOfflineAppointments(db) {
  return db.appointments.map((apt) => {
    const patient = db.patients.find((p) => p.id === apt.patient_id);
    const doctor = db.doctors.find((d) => d.id === apt.doctor_id);
    const treatment = db.treatments.find((t) => t.id === apt.treatment_id);
    const room = db.rooms.find((r) => r.id === apt.room_id);
    return {
      ...apt,
      patients: patient ? { full_name: patient.full_name, rm_number: patient.rm_number } : null,
      doctors: doctor
        ? { full_name: doctor.full_name, specialty: doctor.specialty, gender: doctor.gender }
        : null,
      treatments: treatment ? { name: treatment.name, price: treatment.price } : null,
      rooms: room ? { name: room.name } : null,
    };
  });
}

async function logActivity(title, description, category = 'system') {
  const entry = {
    id: generateId(),
    title,
    description,
    category,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured || !supabase) {
    const db = readOfflineDb();
    db.activity_logs = [entry, ...db.activity_logs].slice(0, 40);
    writeOfflineDb(db);
    return entry;
  }

  const { data, error } = await supabase.from('activity_logs').insert([
    {
      title,
      description,
      category,
    },
  ]).select().single();

  if (error) {
    console.warn('Gagal mencatat activity_logs:', error.message);
    return entry;
  }
  return data;
}

export const clinicService = {
  /**
   * Ambil seluruh data klinik secara paralel (dengan relasi join di Supabase).
   */
  async fetchAllClinicData() {
    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      return {
        patients: db.patients,
        doctors: db.doctors,
        rooms: db.rooms,
        treatments: db.treatments,
        appointments: hydrateOfflineAppointments(db),
        transactions: db.transactions,
        activityLogs: db.activity_logs,
        source: 'offline',
      };
    }

    const [
      patientsRes,
      doctorsRes,
      roomsRes,
      treatmentsRes,
      appointmentsRes,
      transactionsRes,
      logsRes,
    ] = await Promise.all([
      supabase.from('patients').select('*').order('created_at', { ascending: false }),
      supabase.from('doctors').select('*').order('rating', { ascending: false }),
      supabase.from('rooms').select('*').order('room_code', { ascending: true }),
      supabase.from('treatments').select('*').order('total_patients', { ascending: false }),
      supabase
        .from('appointments')
        .select('*, patients(full_name, rm_number), doctors(full_name, specialty, gender), treatments(name, price), rooms(name)')
        .order('appointment_date', { ascending: false })
        .order('appointment_time', { ascending: true }),
      supabase.from('transactions').select('*').order('created_at', { ascending: false }),
      supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(25),
    ]);

    const firstError = [
      patientsRes.error,
      doctorsRes.error,
      roomsRes.error,
      treatmentsRes.error,
      appointmentsRes.error,
      transactionsRes.error,
      logsRes.error,
    ].find(Boolean);

    if (firstError) {
      throw new Error(firstError.message || 'Gagal memuat data dari Supabase');
    }

    return {
      patients: patientsRes.data || [],
      doctors: doctorsRes.data || [],
      rooms: roomsRes.data || [],
      treatments: treatmentsRes.data || [],
      appointments: appointmentsRes.data || [],
      transactions: transactionsRes.data || [],
      activityLogs: logsRes.data || [],
      source: 'supabase',
    };
  },

  // --- PASIEN ---
  async createPatient(payload) {
    const rmNumber = payload.rm_number || `RM-2026-${String(Math.floor(100 + Math.random() * 899))}`;
    const record = {
      rm_number: rmNumber,
      full_name: payload.full_name,
      email: payload.email || '',
      phone: payload.phone,
      age: Number(payload.age) || 25,
      gender: payload.gender || 'Perempuan',
      blood_type: payload.blood_type || 'O',
      allergies: payload.allergies || 'Tidak ada',
      next_visit: payload.next_visit || null,
      status: payload.status || 'Pasien Baru',
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const created = { id: generateId(), ...record, created_at: new Date().toISOString() };
      db.patients = [created, ...db.patients];
      writeOfflineDb(db);
      await logActivity('Pasien Baru Terdaftar', `${created.full_name} (${created.rm_number}) ditambahkan ke direktori`, 'patient');
      return created;
    }

    const { data, error } = await supabase.from('patients').insert([record]).select().single();
    if (error) throw new Error(error.message);
    await logActivity('Pasien Baru Terdaftar', `${data.full_name} (${data.rm_number}) ditambahkan ke direktori`, 'patient');
    return data;
  },

  async updatePatient(patientOrId, payload) {
    const id = resolveId(patientOrId);
    const updates = {
      ...(payload.rm_number ? { rm_number: payload.rm_number } : {}),
      full_name: payload.full_name,
      email: payload.email || '',
      phone: payload.phone,
      age: Number(payload.age) || 25,
      gender: payload.gender || 'Perempuan',
      blood_type: payload.blood_type || 'O',
      allergies: payload.allergies || 'Tidak ada',
      next_visit: payload.next_visit || null,
      status: payload.status || 'Pasien Baru',
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      let updated = null;
      db.patients = db.patients.map((p) => {
        if (p.id === id) {
          updated = { ...p, ...updates };
          return updated;
        }
        return p;
      });
      if (!updated) throw new Error('Data pasien tidak ditemukan');
      writeOfflineDb(db);
      await logActivity(
        'Data Pasien Diperbarui',
        `${updated.full_name} (${updated.rm_number}) diperbarui`,
        'patient'
      );
      return updated;
    }

    const { data, error } = await supabase
      .from('patients')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    await logActivity(
      'Data Pasien Diperbarui',
      `${data.full_name} (${data.rm_number}) diperbarui`,
      'patient'
    );
    return data;
  },

  async deletePatient(patientOrId) {
    const id = resolveId(patientOrId);
    const initialName = typeof patientOrId === 'object' ? patientOrId.full_name : '';
    const initialRm = typeof patientOrId === 'object' ? patientOrId.rm_number : '';

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const target = db.patients.find((p) => p.id === id);
      const label = target
        ? `${target.full_name} (${target.rm_number})`
        : initialName
        ? `${initialName}${initialRm ? ` (${initialRm})` : ''}`
        : 'Pasien';

      db.patients = db.patients.filter((p) => p.id !== id);
      db.medical_records = db.medical_records.filter((r) => r.patient_id !== id);
      removeOfflineAppointments(db, (apt) => apt.patient_id === id);
      writeOfflineDb(db);
      await logActivity('Data Pasien Dihapus', `${label} dihapus dari direktori`, 'patient');
      return true;
    }

    const { data: deleted, error } = await supabase
      .from('patients')
      .delete()
      .eq('id', id)
      .select('full_name, rm_number')
      .maybeSingle();
    if (error) throw new Error(error.message);

    const name = deleted?.full_name || initialName || 'Pasien';
    const rm = deleted?.rm_number || initialRm;
    await logActivity(
      'Data Pasien Dihapus',
      `${name}${rm ? ` (${rm})` : ''} dihapus dari direktori`,
      'patient'
    );
    return true;
  },

  // --- REKAM MEDIS ---
  async getMedicalRecordsByPatient(patientId) {
    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      return db.medical_records
        .filter((r) => r.patient_id === patientId)
        .sort((a, b) => String(b.visit_date).localeCompare(String(a.visit_date)));
    }

    const { data, error } = await supabase
      .from('medical_records')
      .select('*')
      .eq('patient_id', patientId)
      .order('visit_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  },

  async createMedicalRecord(payload, patientName) {
    const record = {
      patient_id: payload.patient_id,
      doctor_name: payload.doctor_name,
      visit_date: payload.visit_date || new Date().toISOString().split('T')[0],
      blood_pressure: payload.blood_pressure,
      weight_kg: Number(payload.weight_kg) || 60,
      temperature_c: Number(payload.temperature_c) || 36.5,
      diagnosis: payload.diagnosis,
      prescription: payload.prescription,
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const created = { id: generateId(), ...record, created_at: new Date().toISOString() };
      db.medical_records = [created, ...db.medical_records];
      writeOfflineDb(db);
      await logActivity(
        'Rekam Medis Ditambahkan',
        `Catatan pemeriksaan ${patientName || 'pasien'} oleh ${record.doctor_name}`,
        'patient'
      );
      return created;
    }

    const { data, error } = await supabase.from('medical_records').insert([record]).select().single();
    if (error) throw new Error(error.message);
    await logActivity(
      'Rekam Medis Ditambahkan',
      `Catatan pemeriksaan ${patientName || 'pasien'} oleh ${record.doctor_name}`,
      'patient'
    );
    return data;
  },

  // --- JANJI TEMU + OTOMATIS TAGIHAN KASIR ---
  async createAppointment(payload) {
    const bookingCode = `APT-${Math.floor(1300 + Math.random() * 8699)}`;
    const txCode = `TXN-${Math.floor(100 + Math.random() * 899)}`;
    const record = {
      booking_code: bookingCode,
      patient_id: payload.patient_id,
      doctor_id: payload.doctor_id,
      treatment_id: payload.treatment_id,
      room_id: payload.room_id,
      appointment_date: payload.appointment_date,
      appointment_time: payload.appointment_time,
      payment_status: 'Menunggu',
      status: 'Menunggu',
      notes: payload.notes || '',
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const createdApt = { id: generateId(), ...record, created_at: new Date().toISOString() };
      db.appointments = [createdApt, ...db.appointments];

      const patient = db.patients.find((p) => p.id === payload.patient_id);
      const treatment = db.treatments.find((t) => t.id === payload.treatment_id);

      const newTx = {
        id: generateId(),
        tx_code: txCode,
        appointment_id: createdApt.id,
        patient_name: patient?.full_name || 'Pasien Klinik',
        treatment_name: treatment?.name || 'Konsultasi Klinik',
        payment_method: payload.payment_method || 'QRIS',
        amount: Number(treatment?.price || 150000),
        status: 'Menunggu',
        tx_date: payload.appointment_date,
        created_at: new Date().toISOString(),
      };
      db.transactions = [newTx, ...db.transactions];
      writeOfflineDb(db);

      await logActivity(
        'Janji Temu Baru Dibuat',
        `${bookingCode} untuk ${newTx.patient_name} (${newTx.treatment_name})`,
        'booking'
      );
      return createdApt;
    }

    const { data: createdApt, error: aptErr } = await supabase
      .from('appointments')
      .insert([record])
      .select('*, patients(full_name, rm_number), doctors(full_name, specialty, gender), treatments(name, price), rooms(name)')
      .single();

    if (aptErr) throw new Error(aptErr.message);

    const txRecord = {
      tx_code: txCode,
      appointment_id: createdApt.id,
      patient_name: createdApt.patients?.full_name || 'Pasien Klinik',
      treatment_name: createdApt.treatments?.name || 'Konsultasi Klinik',
      payment_method: payload.payment_method || 'QRIS',
      amount: Number(createdApt.treatments?.price || 150000),
      status: 'Menunggu',
      tx_date: payload.appointment_date,
    };

    const { error: txErr } = await supabase.from('transactions').insert([txRecord]);
    if (txErr) {
      console.warn('Tagihan otomatis gagal dibuat:', txErr.message);
    }

    await logActivity(
      'Janji Temu Baru Dibuat',
      `${bookingCode} untuk ${txRecord.patient_name} (${txRecord.treatment_name})`,
      'booking'
    );
    return createdApt;
  },

  async updateAppointmentStatus(appointment, nextStatus) {
    const paymentStatus = nextStatus === 'Dibatalkan' ? 'Dibatalkan' : appointment.payment_status;

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      db.appointments = db.appointments.map((item) =>
        item.id === appointment.id
          ? { ...item, status: nextStatus, payment_status: paymentStatus }
          : item
      );
      if (nextStatus === 'Dibatalkan') {
        db.transactions = db.transactions.map((tx) =>
          tx.appointment_id === appointment.id ? { ...tx, status: 'Gagal' } : tx
        );
      }
      writeOfflineDb(db);
      await logActivity(
        `Status Janji Temu: ${nextStatus}`,
        `${appointment.booking_code} (${appointment.patients?.full_name || 'Pasien'}) diperbarui menjadi ${nextStatus}`,
        'booking'
      );
      return true;
    }

    const { error } = await supabase
      .from('appointments')
      .update({ status: nextStatus, payment_status: paymentStatus })
      .eq('id', appointment.id);
    if (error) throw new Error(error.message);

    if (nextStatus === 'Dibatalkan') {
      await supabase
        .from('transactions')
        .update({ status: 'Gagal' })
        .eq('appointment_id', appointment.id);
    }

    await logActivity(
      `Status Janji Temu: ${nextStatus}`,
      `${appointment.booking_code} (${appointment.patients?.full_name || 'Pasien'}) diperbarui menjadi ${nextStatus}`,
      'booking'
    );
    return true;
  },

  async updateAppointment(appointmentOrId, payload) {
    const id = resolveId(appointmentOrId);
    const prevObj = typeof appointmentOrId === 'object' ? appointmentOrId : null;
    const nextStatus = payload.status || prevObj?.status || 'Menunggu';
    let nextPaymentStatus = payload.payment_status ?? prevObj?.payment_status ?? 'Menunggu';
    if (nextStatus === 'Dibatalkan') {
      nextPaymentStatus = 'Dibatalkan';
    } else if (nextPaymentStatus === 'Dibatalkan') {
      nextPaymentStatus = 'Menunggu';
    }

    const updates = {
      patient_id: payload.patient_id,
      doctor_id: payload.doctor_id,
      treatment_id: payload.treatment_id,
      room_id: payload.room_id,
      appointment_date: payload.appointment_date,
      appointment_time: payload.appointment_time,
      status: nextStatus,
      payment_status: nextPaymentStatus,
      notes: payload.notes || '',
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      let updated = null;
      db.appointments = db.appointments.map((item) => {
        if (item.id === id) {
          updated = { ...item, ...updates };
          return updated;
        }
        return item;
      });
      if (!updated) throw new Error('Data janji temu tidak ditemukan');

      const patient = db.patients.find((p) => p.id === updates.patient_id);
      const treatment = db.treatments.find((t) => t.id === updates.treatment_id);

      db.transactions = db.transactions.map((tx) => {
        if (tx.appointment_id !== id || tx.status === 'Lunas') return tx;
        return {
          ...tx,
          patient_name: patient?.full_name || tx.patient_name,
          treatment_name: treatment?.name || tx.treatment_name,
          payment_method: payload.payment_method || tx.payment_method,
          amount: Number(treatment?.price ?? tx.amount),
          tx_date: updates.appointment_date,
          status: nextStatus === 'Dibatalkan' ? 'Gagal' : 'Menunggu',
        };
      });

      writeOfflineDb(db);
      await logActivity(
        'Janji Temu Diperbarui',
        `${updated.booking_code} (${patient?.full_name || 'Pasien'}) diperbarui`,
        'booking'
      );
      return updated;
    }

    const { data: updatedApt, error } = await supabase
      .from('appointments')
      .update(updates)
      .eq('id', id)
      .select('*, patients(full_name, rm_number), doctors(full_name, specialty, gender), treatments(name, price), rooms(name)')
      .single();
    if (error) throw new Error(error.message);

    const txUpdates = {
      patient_name: updatedApt.patients?.full_name || 'Pasien Klinik',
      treatment_name: updatedApt.treatments?.name || 'Konsultasi Klinik',
      amount: Number(updatedApt.treatments?.price || 150000),
      tx_date: updates.appointment_date,
      status: nextStatus === 'Dibatalkan' ? 'Gagal' : 'Menunggu',
      ...(payload.payment_method ? { payment_method: payload.payment_method } : {}),
    };

    await supabase
      .from('transactions')
      .update(txUpdates)
      .eq('appointment_id', id)
      .neq('status', 'Lunas');

    await logActivity(
      'Janji Temu Diperbarui',
      `${updatedApt.booking_code} (${updatedApt.patients?.full_name || 'Pasien'}) diperbarui`,
      'booking'
    );
    return updatedApt;
  },

  async deleteAppointment(appointmentOrId) {
    const id = resolveId(appointmentOrId);
    const initialCode = typeof appointmentOrId === 'object' ? appointmentOrId.booking_code : '';
    const initialPatient =
      typeof appointmentOrId === 'object' ? appointmentOrId.patients?.full_name : '';

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const target = db.appointments.find((a) => a.id === id);
      const patient = target ? db.patients.find((p) => p.id === target.patient_id) : null;
      const code = target?.booking_code || initialCode || 'Janji Temu';
      const patientName = patient?.full_name || initialPatient;

      removeOfflineAppointments(db, (apt) => apt.id === id);
      writeOfflineDb(db);
      await logActivity(
        'Janji Temu Dihapus',
        `${code}${patientName ? ` (${patientName})` : ''} dihapus dari jadwal`,
        'booking'
      );
      return true;
    }

    const { data: deleted, error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', id)
      .select('booking_code')
      .maybeSingle();
    if (error) throw new Error(error.message);

    const code = deleted?.booking_code || initialCode || 'Janji Temu';
    await logActivity(
      'Janji Temu Dihapus',
      `${code}${initialPatient ? ` (${initialPatient})` : ''} dihapus dari jadwal`,
      'booking'
    );
    return true;
  },

  // --- LAYANAN & TINDAKAN ---
  async createTreatment(payload) {
    const code = payload.code || `LYN-${String(Math.floor(100 + Math.random() * 899))}`;
    const record = {
      code,
      name: payload.name,
      category: payload.category,
      duration_minutes: Number(payload.duration_minutes) || 30,
      price: Number(payload.price) || 150000,
      total_patients: Number(payload.total_patients) || 0,
      status: payload.status || 'Aktif',
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const created = { id: generateId(), ...record, created_at: new Date().toISOString() };
      db.treatments = [created, ...db.treatments];
      writeOfflineDb(db);
      await logActivity('Layanan Medis Ditambahkan', `${created.name} (${formatRupiah(created.price)})`, 'system');
      return created;
    }

    const { data, error } = await supabase.from('treatments').insert([record]).select().single();
    if (error) throw new Error(error.message);
    await logActivity('Layanan Medis Ditambahkan', `${data.name} (${formatRupiah(data.price)})`, 'system');
    return data;
  },

  async updateTreatment(treatmentOrId, payload) {
    const id = resolveId(treatmentOrId);
    const updates = {
      ...(payload.code ? { code: payload.code } : {}),
      name: payload.name,
      category: payload.category,
      duration_minutes: Number(payload.duration_minutes) || 30,
      price: Number(payload.price) || 150000,
      ...(payload.total_patients !== undefined
        ? { total_patients: Number(payload.total_patients) || 0 }
        : {}),
      status: payload.status || 'Aktif',
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      let updated = null;
      db.treatments = db.treatments.map((t) => {
        if (t.id === id) {
          updated = { ...t, ...updates };
          return updated;
        }
        return t;
      });
      if (!updated) throw new Error('Data layanan tidak ditemukan');
      writeOfflineDb(db);
      await logActivity(
        'Layanan Medis Diperbarui',
        `${updated.name} (${formatRupiah(updated.price)})`,
        'system'
      );
      return updated;
    }

    const { data, error } = await supabase
      .from('treatments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    await logActivity(
      'Layanan Medis Diperbarui',
      `${data.name} (${formatRupiah(data.price)})`,
      'system'
    );
    return data;
  },

  async deleteTreatment(treatmentOrId) {
    const id = resolveId(treatmentOrId);
    const initialName = typeof treatmentOrId === 'object' ? treatmentOrId.name : '';
    const initialCode = typeof treatmentOrId === 'object' ? treatmentOrId.code : '';

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const target = db.treatments.find((t) => t.id === id);
      const name = target?.name || initialName || 'Layanan Medis';
      const code = target?.code || initialCode;

      db.treatments = db.treatments.filter((t) => t.id !== id);
      removeOfflineAppointments(db, (apt) => apt.treatment_id === id);
      writeOfflineDb(db);
      await logActivity(
        'Layanan Medis Dihapus',
        `${name}${code ? ` (${code})` : ''} dihapus dari katalog layanan`,
        'system'
      );
      return true;
    }

    const { data: deleted, error } = await supabase
      .from('treatments')
      .delete()
      .eq('id', id)
      .select('name, code')
      .maybeSingle();
    if (error) throw new Error(error.message);

    const name = deleted?.name || initialName || 'Layanan Medis';
    const code = deleted?.code || initialCode;
    await logActivity(
      'Layanan Medis Dihapus',
      `${name}${code ? ` (${code})` : ''} dihapus dari katalog layanan`,
      'system'
    );
    return true;
  },

  // --- DOKTER ---
  async createDoctor(payload) {
    const record = {
      full_name: payload.full_name,
      gender: payload.gender || 'female',
      specialty: payload.specialty,
      room_name: payload.room_name,
      schedule: payload.schedule,
      rating: Number(payload.rating) || 4.8,
      status: payload.status || 'Tersedia',
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const created = { id: generateId(), ...record, created_at: new Date().toISOString() };
      db.doctors = [created, ...db.doctors];
      writeOfflineDb(db);
      await logActivity('Dokter Baru Ditambahkan', `${created.full_name} (${created.specialty})`, 'system');
      return created;
    }

    const { data, error } = await supabase.from('doctors').insert([record]).select().single();
    if (error) throw new Error(error.message);
    await logActivity('Dokter Baru Ditambahkan', `${data.full_name} (${data.specialty})`, 'system');
    return data;
  },

  async updateDoctor(doctorOrId, payload) {
    const id = resolveId(doctorOrId);
    const updates = {
      full_name: payload.full_name,
      gender: payload.gender || 'female',
      specialty: payload.specialty,
      room_name: payload.room_name,
      schedule: payload.schedule,
      rating: Number(payload.rating) || 4.8,
      status: payload.status || 'Tersedia',
    };

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      let updated = null;
      db.doctors = db.doctors.map((d) => {
        if (d.id === id) {
          updated = { ...d, ...updates };
          return updated;
        }
        return d;
      });
      if (!updated) throw new Error('Data dokter tidak ditemukan');
      writeOfflineDb(db);
      await logActivity(
        'Data Dokter Diperbarui',
        `${updated.full_name} (${updated.specialty}) diperbarui`,
        'system'
      );
      return updated;
    }

    const { data, error } = await supabase
      .from('doctors')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    await logActivity(
      'Data Dokter Diperbarui',
      `${data.full_name} (${data.specialty}) diperbarui`,
      'system'
    );
    return data;
  },

  async deleteDoctor(doctorOrId) {
    const id = resolveId(doctorOrId);
    const initialName = typeof doctorOrId === 'object' ? doctorOrId.full_name : '';
    const initialSpecialty = typeof doctorOrId === 'object' ? doctorOrId.specialty : '';

    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      const target = db.doctors.find((d) => d.id === id);
      const name = target?.full_name || initialName || 'Dokter';
      const specialty = target?.specialty || initialSpecialty;

      db.doctors = db.doctors.filter((d) => d.id !== id);
      removeOfflineAppointments(db, (apt) => apt.doctor_id === id);
      writeOfflineDb(db);
      await logActivity(
        'Data Dokter Dihapus',
        `${name}${specialty ? ` (${specialty})` : ''} dihapus dari direktori dokter`,
        'system'
      );
      return true;
    }

    const { data: deleted, error } = await supabase
      .from('doctors')
      .delete()
      .eq('id', id)
      .select('full_name, specialty')
      .maybeSingle();
    if (error) throw new Error(error.message);

    const name = deleted?.full_name || initialName || 'Dokter';
    const specialty = deleted?.specialty || initialSpecialty;
    await logActivity(
      'Data Dokter Dihapus',
      `${name}${specialty ? ` (${specialty})` : ''} dihapus dari direktori dokter`,
      'system'
    );
    return true;
  },

  async updateDoctorStatus(doctor, nextStatus) {
    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      db.doctors = db.doctors.map((d) => (d.id === doctor.id ? { ...d, status: nextStatus } : d));
      writeOfflineDb(db);
      await logActivity('Status Dokter Diperbarui', `${doctor.full_name} kini berstatus ${nextStatus}`, 'system');
      return true;
    }

    const { error } = await supabase.from('doctors').update({ status: nextStatus }).eq('id', doctor.id);
    if (error) throw new Error(error.message);
    await logActivity('Status Dokter Diperbarui', `${doctor.full_name} kini berstatus ${nextStatus}`, 'system');
    return true;
  },

  // --- RUANG & POLI ---
  async updateRoomStatus(room, nextStatus) {
    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      db.rooms = db.rooms.map((r) => (r.id === room.id ? { ...r, status: nextStatus } : r));
      writeOfflineDb(db);
      await logActivity('Status Ruangan Diubah', `${room.name} (${room.room_code}) kini ${nextStatus}`, 'system');
      return true;
    }

    const { error } = await supabase.from('rooms').update({ status: nextStatus }).eq('id', room.id);
    if (error) throw new Error(error.message);
    await logActivity('Status Ruangan Diubah', `${room.name} (${room.room_code}) kini ${nextStatus}`, 'system');
    return true;
  },

  // --- KASIR & TAGIHAN ---
  async confirmTransactionPaid(tx) {
    if (!isSupabaseConfigured || !supabase) {
      const db = readOfflineDb();
      db.transactions = db.transactions.map((t) => (t.id === tx.id ? { ...t, status: 'Lunas' } : t));
      if (tx.appointment_id) {
        db.appointments = db.appointments.map((a) =>
          a.id === tx.appointment_id ? { ...a, payment_status: 'Lunas' } : a
        );
      }
      writeOfflineDb(db);
      await logActivity(
        'Pembayaran Dikonfirmasi Lunas',
        `${tx.tx_code} atas nama ${tx.patient_name} sebesar ${formatRupiah(tx.amount)}`,
        'payment'
      );
      return true;
    }

    const { error: txErr } = await supabase
      .from('transactions')
      .update({ status: 'Lunas' })
      .eq('id', tx.id);
    if (txErr) throw new Error(txErr.message);

    if (tx.appointment_id) {
      const { error: aptErr } = await supabase
        .from('appointments')
        .update({ payment_status: 'Lunas' })
        .eq('id', tx.appointment_id);
      if (aptErr) console.warn('Gagal memperbarui payment_status janji temu:', aptErr.message);
    }

    await logActivity(
      'Pembayaran Dikonfirmasi Lunas',
      `${tx.tx_code} atas nama ${tx.patient_name} sebesar ${formatRupiah(tx.amount)}`,
      'payment'
    );
    return true;
  },

  // --- RESET & RESEED DEMO DATA ---
  async resetAndReseedDemoData() {
    if (!isSupabaseConfigured || !supabase) {
      const fresh = getDefaultOfflineDb();
      writeOfflineDb(fresh);
      return { mode: 'offline' };
    }

    // Hapus data lama sesuai urutan relasi FK
    await supabase.from('activity_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('transactions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('medical_records').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('appointments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('treatments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('rooms').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('doctors').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('patients').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    // Masukkan ulang data awal Indonesia
    const cleanPatients = DEMO_PATIENTS.map(({ created_at: _createdAt, ...rest }) => rest);
    const cleanAppointments = DEMO_APPOINTMENTS.map(({ created_at: _createdAt, ...rest }) => rest);
    const cleanLogs = DEMO_ACTIVITY_LOGS.map(({ id: _id, ...rest }) => rest);

    await supabase.from('patients').insert(cleanPatients);
    await supabase.from('doctors').insert(DEMO_DOCTORS);
    await supabase.from('rooms').insert(DEMO_ROOMS);
    await supabase.from('treatments').insert(DEMO_TREATMENTS);
    await supabase.from('appointments').insert(cleanAppointments);
    await supabase.from('medical_records').insert(DEMO_MEDICAL_RECORDS);
    await supabase.from('transactions').insert(DEMO_TRANSACTIONS);
    await supabase.from('activity_logs').insert([
      ...cleanLogs,
      {
        title: 'Reset Data Demo Berhasil',
        description: 'Seluruh data demo CareFlow Medical telah dipulihkan ke kondisi awal',
        category: 'system',
      },
    ]);

    return { mode: 'supabase' };
  },

  // --- SUPABASE REALTIME ---
  subscribeToClinicChanges(onChange) {
    if (!isSupabaseConfigured || !supabase) return () => {};

    const tables = [
      'patients',
      'doctors',
      'rooms',
      'treatments',
      'appointments',
      'medical_records',
      'transactions',
      'activity_logs',
    ];

    const channel = supabase.channel('careflow-clinic-realtime');
    tables.forEach((table) => {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => {
          onChange(table);
        }
      );
    });

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
