-- =============================================================================
-- CareFlow Medical — Skema Database PostgreSQL & Data Awal (Supabase)
-- Jalankan seluruh skrip ini di Supabase SQL Editor untuk menyiapkan database.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabel Pasien (patients)
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rm_number TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  age INTEGER NOT NULL DEFAULT 25,
  gender TEXT NOT NULL DEFAULT 'Perempuan',
  blood_type TEXT NOT NULL DEFAULT 'O',
  allergies TEXT DEFAULT 'Tidak ada',
  next_visit DATE,
  status TEXT NOT NULL DEFAULT 'Terverifikasi' CHECK (status IN ('Terverifikasi', 'Pasien Baru', 'Butuh Review')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Dokter & Tenaga Medis (doctors)
CREATE TABLE IF NOT EXISTS public.doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  gender TEXT NOT NULL DEFAULT 'female' CHECK (gender IN ('female', 'male')),
  specialty TEXT NOT NULL,
  room_name TEXT NOT NULL,
  schedule TEXT NOT NULL,
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.8,
  status TEXT NOT NULL DEFAULT 'Tersedia' CHECK (status IN ('Tersedia', 'Sedang Praktik', 'Offline')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.doctors
  ADD COLUMN IF NOT EXISTS gender TEXT NOT NULL DEFAULT 'female';

-- 3. Tabel Ruang & Poli (rooms)
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  floor TEXT NOT NULL,
  facilities TEXT NOT NULL,
  occupancy_rate INTEGER NOT NULL DEFAULT 0 CHECK (occupancy_rate >= 0 AND occupancy_rate <= 100),
  status TEXT NOT NULL DEFAULT 'Tersedia' CHECK (status IN ('Tersedia', 'Digunakan', 'Pemeliharaan')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Layanan & Tindakan (treatments)
CREATE TABLE IF NOT EXISTS public.treatments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Poli Umum', 'Poli Gigi', 'Estetika & Kulit', 'Poli Anak', 'Laboratorium')),
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  price BIGINT NOT NULL DEFAULT 150000,
  total_patients INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Promo', 'Arsip')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Janji Temu (appointments)
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  treatment_id UUID NOT NULL REFERENCES public.treatments(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  appointment_date DATE NOT NULL,
  appointment_time TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'Menunggu' CHECK (payment_status IN ('Lunas', 'Menunggu', 'Dibatalkan')),
  status TEXT NOT NULL DEFAULT 'Menunggu' CHECK (status IN ('Terkonfirmasi', 'Menunggu', 'Selesai', 'Dibatalkan')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Tabel Rekam Medis (medical_records)
CREATE TABLE IF NOT EXISTS public.medical_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  doctor_name TEXT NOT NULL,
  visit_date DATE NOT NULL DEFAULT CURRENT_DATE,
  blood_pressure TEXT NOT NULL DEFAULT '120/80 mmHg',
  weight_kg NUMERIC(5,1) NOT NULL DEFAULT 60.0,
  temperature_c NUMERIC(4,1) NOT NULL DEFAULT 36.5,
  diagnosis TEXT NOT NULL,
  prescription TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tabel Transaksi Kasir & Tagihan (transactions)
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tx_code TEXT NOT NULL UNIQUE,
  appointment_id UUID REFERENCES public.appointments(id) ON DELETE SET NULL,
  patient_name TEXT NOT NULL,
  treatment_name TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'QRIS' CHECK (payment_method IN ('QRIS', 'Transfer Bank', 'Tunai', 'Asuransi')),
  amount BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Menunggu' CHECK (status IN ('Lunas', 'Menunggu', 'Gagal')),
  tx_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Tabel Log Aktivitas (activity_logs)
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'system' CHECK (category IN ('booking', 'payment', 'patient', 'system')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Catatan Produksi: Kebijakan di bawah bersifat permisif (anon/public read-write)
-- agar frontend React dapat langsung beroperasi tanpa error 403.
-- Untuk lingkungan produksi dengan Supabase Auth, perketat kebijakan menjadi
-- authenticated/role-based policy.
-- =============================================================================

ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.treatments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'patients', 'doctors', 'rooms', 'treatments',
    'appointments', 'medical_records', 'transactions', 'activity_logs'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Public full access %I" ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "Public full access %I" ON public.%I FOR ALL USING (true) WITH CHECK (true);', tbl, tbl);
  END LOOP;
END $$;

-- Aktifkan Supabase Realtime untuk seluruh tabel
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'patients', 'doctors', 'rooms', 'treatments',
    'appointments', 'medical_records', 'transactions', 'activity_logs'
  ]
  LOOP
    BEGIN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', tbl);
    EXCEPTION WHEN duplicate_object THEN
      NULL;
    END;
  END LOOP;
END $$;

-- =============================================================================
-- DATA AWAL (SEED DATA INDONESIA)
-- =============================================================================

-- Pasien (10 baris)
INSERT INTO public.patients (id, rm_number, full_name, email, phone, age, gender, blood_type, allergies, next_visit, status) VALUES
  ('10000000-0000-0000-0000-000000000001', 'RM-2026-001', 'Siti Rahmawati', 'siti.rahmawati@email.id', '0812-3456-7801', 34, 'Perempuan', 'O', 'Penisilin', '2026-12-03', 'Terverifikasi'),
  ('10000000-0000-0000-0000-000000000002', 'RM-2026-002', 'Budi Santoso', 'budi.santoso@email.id', '0813-9876-5402', 42, 'Laki-laki', 'A', 'Tidak ada', '2026-12-02', 'Terverifikasi'),
  ('10000000-0000-0000-0000-000000000003', 'RM-2026-003', 'Ayu Lestari', 'ayu.lestari@email.id', '0856-1122-3303', 27, 'Perempuan', 'B', 'Debu & Udang', '2026-12-04', 'Pasien Baru'),
  ('10000000-0000-0000-0000-000000000004', 'RM-2026-004', 'Dimas Saputra', 'dimas.saputra@email.id', '0815-7788-9904', 31, 'Laki-laki', 'AB', 'Tidak ada', '2026-12-01', 'Terverifikasi'),
  ('10000000-0000-0000-0000-000000000005', 'RM-2026-005', 'Rina Marlina', 'rina.marlina@email.id', '0821-4455-6605', 29, 'Perempuan', 'O', 'Ibuprofen', '2026-12-05', 'Butuh Review'),
  ('10000000-0000-0000-0000-000000000006', 'RM-2026-006', 'Hendra Wijaya', 'hendra.wijaya@email.id', '0811-2233-4406', 48, 'Laki-laki', 'A', 'Tidak ada', '2026-12-06', 'Terverifikasi'),
  ('10000000-0000-0000-0000-000000000007', 'RM-2026-007', 'Dewi Anggraini', 'dewi.anggraini@email.id', '0818-5566-7707', 24, 'Perempuan', 'B', 'Sulfa', '2026-12-02', 'Pasien Baru'),
  ('10000000-0000-0000-0000-000000000008', 'RM-2026-008', 'Fajar Nugroho', 'fajar.nugroho@email.id', '0878-9900-1108', 37, 'Laki-laki', 'O', 'Tidak ada', '2026-12-07', 'Terverifikasi'),
  ('10000000-0000-0000-0000-000000000009', 'RM-2026-009', 'Maya Kartika', 'maya.kartika@email.id', '0852-6677-8809', 33, 'Perempuan', 'A', 'Seafood', '2026-12-08', 'Butuh Review'),
  ('10000000-0000-0000-0000-000000000010', 'RM-2026-010', 'Rizky Ramadhan', 'rizky.ramadhan@email.id', '0819-3344-5510', 6, 'Laki-laki', 'O', 'Tidak ada', '2026-12-03', 'Terverifikasi')
ON CONFLICT (rm_number) DO NOTHING;

-- Dokter (8 baris)
INSERT INTO public.doctors (id, full_name, gender, specialty, room_name, schedule, rating, status) VALUES
  ('20000000-0000-0000-0000-000000000001', 'dr. Raka Pratama, Sp.PD', 'male', 'Penyakit Dalam', 'Poli Penyakit Dalam 1', 'Senin - Jumat, 08:00 - 15:00', 4.9, 'Tersedia'),
  ('20000000-0000-0000-0000-000000000002', 'drg. Nabila Kusuma', 'female', 'Kedokteran Gigi', 'Poli Gigi & Bedah Mulut', 'Senin - Sabtu, 09:00 - 16:00', 4.9, 'Sedang Praktik'),
  ('20000000-0000-0000-0000-000000000003', 'dr. Clarissa Wijaya, Sp.KK', 'female', 'Kulit & Estetika', 'Klinik Estetika Melati', 'Selasa - Sabtu, 10:00 - 17:00', 4.8, 'Tersedia'),
  ('20000000-0000-0000-0000-000000000004', 'dr. Bagus Setiawan, Sp.A', 'male', 'Kesehatan Anak', 'Poli Anak Ceria', 'Senin - Jumat, 08:00 - 14:00', 4.9, 'Sedang Praktik'),
  ('20000000-0000-0000-0000-000000000005', 'dr. Amanda Putri', 'female', 'Dokter Umum', 'Poli Umum Anggrek', 'Senin - Minggu, 07:00 - 14:00', 4.7, 'Tersedia'),
  ('20000000-0000-0000-0000-000000000006', 'dr. Reza Mahendra, Sp.PK', 'male', 'Patologi Klinik', 'Laboratorium Sentral', 'Senin - Jumat, 08:00 - 16:00', 4.8, 'Tersedia'),
  ('20000000-0000-0000-0000-000000000007', 'drg. Kevin Tanoto, Sp.Ort', 'male', 'Ortodonti', 'Poli Gigi & Bedah Mulut', 'Rabu - Minggu, 11:00 - 18:00', 4.7, 'Offline'),
  ('20000000-0000-0000-0000-000000000008', 'dr. Tari Anindita', 'female', 'Dokter Umum', 'Poli Umum Kenanga', 'Senin - Sabtu, 14:00 - 21:00', 4.6, 'Sedang Praktik')
ON CONFLICT (id) DO NOTHING;

-- Ruang & Poli (8 baris)
INSERT INTO public.rooms (id, room_code, name, floor, facilities, occupancy_rate, status) VALUES
  ('30000000-0000-0000-0000-000000000001', 'RNG-101', 'Poli Umum Anggrek', 'Lantai 1', 'Bed Pemeriksaan, EKG Portable, Oksigen Sentral', 78, 'Digunakan'),
  ('30000000-0000-0000-0000-000000000002', 'RNG-102', 'Poli Umum Kenanga', 'Lantai 1', 'Bed Pemeriksaan, Nebulizer, Tensi Digital', 64, 'Tersedia'),
  ('30000000-0000-0000-0000-000000000003', 'RNG-103', 'Poli Anak Ceria', 'Lantai 1', 'Timbangan Bayi, Area Bermain, Nebulizer Anak', 82, 'Digunakan'),
  ('30000000-0000-0000-0000-000000000004', 'RNG-201', 'Poli Gigi & Bedah Mulut', 'Lantai 2', 'Dental Unit Premium, Intraoral Camera, Sterilizer UV', 88, 'Digunakan'),
  ('30000000-0000-0000-0000-000000000005', 'RNG-202', 'Poli Penyakit Dalam 1', 'Lantai 2', 'USG Abdomen, EKG 12-Lead, Monitor Vital', 72, 'Tersedia'),
  ('30000000-0000-0000-0000-000000000006', 'RNG-203', 'Klinik Estetika Melati', 'Lantai 2', 'Laser Nd:YAG, HydraFacial Pro, Lampu Terapi LED', 68, 'Tersedia'),
  ('30000000-0000-0000-0000-000000000007', 'RNG-301', 'Laboratorium Sentral', 'Lantai 3', 'Hematology Analyzer, Centrifuge, Cold Storage', 55, 'Tersedia'),
  ('30000000-0000-0000-0000-000000000008', 'RNG-302', 'Ruang Tindakan Steril', 'Lantai 3', 'Lampu Operasi LED, Autoclave, Monitor Pasien', 35, 'Pemeliharaan')
ON CONFLICT (room_code) DO NOTHING;

-- Layanan & Tindakan (10 baris)
INSERT INTO public.treatments (id, code, name, category, duration_minutes, price, total_patients, status) VALUES
  ('40000000-0000-0000-0000-000000000001', 'LYN-001', 'Konsultasi Dokter Umum & Cek Vital', 'Poli Umum', 20, 150000, 342, 'Aktif'),
  ('40000000-0000-0000-0000-000000000002', 'LYN-002', 'Konsultasi Spesialis Penyakit Dalam', 'Poli Umum', 30, 350000, 198, 'Aktif'),
  ('40000000-0000-0000-0000-000000000003', 'LYN-003', 'Scaling & Polishing Gigi Ultrasonik', 'Poli Gigi', 45, 450000, 265, 'Promo'),
  ('40000000-0000-0000-0000-000000000004', 'LYN-004', 'Tambal Gigi Estetik Komposit', 'Poli Gigi', 40, 550000, 144, 'Aktif'),
  ('40000000-0000-0000-0000-000000000005', 'LYN-005', 'Perawatan Wajah Laser Rejuvenation', 'Estetika & Kulit', 50, 950000, 189, 'Promo'),
  ('40000000-0000-0000-0000-000000000006', 'LYN-006', 'Konsultasi Dermatologi & Terapi Jerawat', 'Estetika & Kulit', 30, 380000, 162, 'Aktif'),
  ('40000000-0000-0000-0000-000000000007', 'LYN-007', 'Imunisasi Anak & Pemantauan Tumbuh Kembang', 'Poli Anak', 30, 425000, 214, 'Aktif'),
  ('40000000-0000-0000-0000-000000000008', 'LYN-008', 'Konsultasi Anak & Terapi Nebulizer', 'Poli Anak', 25, 295000, 178, 'Aktif'),
  ('40000000-0000-0000-0000-000000000009', 'LYN-009', 'Paket Medical Check Up Lengkap', 'Laboratorium', 60, 1250000, 156, 'Promo'),
  ('40000000-0000-0000-0000-000000000010', 'LYN-010', 'Panel Cek Darah & Profil Lipid', 'Laboratorium', 20, 320000, 230, 'Aktif')
ON CONFLICT (code) DO NOTHING;

-- Janji Temu (10 baris)
INSERT INTO public.appointments (id, booking_code, patient_id, doctor_id, treatment_id, room_id, appointment_date, appointment_time, payment_status, status, notes) VALUES
  ('50000000-0000-0000-0000-000000000001', 'APT-1258', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000005', '2026-12-01', '09:00', 'Lunas', 'Terkonfirmasi', 'Kontrol tekanan darah dan hasil lab rutin'),
  ('50000000-0000-0000-0000-000000000002', 'APT-1259', '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000003', '30000000-0000-0000-0000-000000000004', '2026-12-01', '10:00', 'Menunggu', 'Menunggu', 'Scaling rutin 6 bulanan'),
  ('50000000-0000-0000-0000-000000000003', 'APT-1260', '10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000005', '30000000-0000-0000-0000-000000000006', '2026-12-01', '11:30', 'Lunas', 'Terkonfirmasi', 'Sesi laser perawatan wajah ke-2'),
  ('50000000-0000-0000-0000-000000000004', 'APT-1261', '10000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000006', '40000000-0000-0000-0000-000000000009', '30000000-0000-0000-0000-000000000007', '2026-12-01', '13:00', 'Lunas', 'Selesai', 'Puasa 10 jam sebelum pengambilan sampel'),
  ('50000000-0000-0000-0000-000000000005', 'APT-1262', '10000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000005', '40000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', '2026-12-01', '14:15', 'Menunggu', 'Menunggu', 'Keluhan demam ringan & batuk sejak 2 hari'),
  ('50000000-0000-0000-0000-000000000006', 'APT-1263', '10000000-0000-0000-0000-000000000006', '20000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000005', '2026-12-02', '09:30', 'Lunas', 'Terkonfirmasi', 'Evaluasi pengobatan diabetes'),
  ('50000000-0000-0000-0000-000000000007', 'APT-1264', '10000000-0000-0000-0000-000000000007', '20000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000006', '30000000-0000-0000-0000-000000000006', '2026-12-02', '11:00', 'Dibatalkan', 'Dibatalkan', 'Pasien menjadwalkan ulang minggu depan'),
  ('50000000-0000-0000-0000-000000000008', 'APT-1265', '10000000-0000-0000-0000-000000000008', '20000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000004', '30000000-0000-0000-0000-000000000004', '2026-12-02', '14:00', 'Lunas', 'Terkonfirmasi', 'Penambalan gigi geraham kanan bawah'),
  ('50000000-0000-0000-0000-000000000009', 'APT-1266', '10000000-0000-0000-0000-000000000009', '20000000-0000-0000-0000-000000000006', '40000000-0000-0000-0000-000000000010', '30000000-0000-0000-0000-000000000007', '2026-12-03', '08:30', 'Menunggu', 'Menunggu', 'Cek kolesterol total & trigliserida'),
  ('50000000-0000-0000-0000-000000000010', 'APT-1267', '10000000-0000-0000-0000-000000000010', '20000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000007', '30000000-0000-0000-0000-000000000003', '2026-12-03', '10:30', 'Lunas', 'Terkonfirmasi', 'Vaksinasi booster anak & cek berat badan')
ON CONFLICT (booking_code) DO NOTHING;

-- Rekam Medis (8 baris)
INSERT INTO public.medical_records (id, patient_id, doctor_name, visit_date, blood_pressure, weight_kg, temperature_c, diagnosis, prescription) VALUES
  ('60000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'dr. Raka Pratama, Sp.PD', '2026-11-18', '128/82 mmHg', 58.5, 36.6, 'Hipertensi Derajat I Terkontrol', 'Amlodipine 5mg 1x1 pagi, edukasi diet rendah garam'),
  ('60000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'drg. Nabila Kusuma', '2026-11-20', '120/78 mmHg', 72.0, 36.5, 'Gingivitis Ringan & Kalkulus Supragingiva', 'Scaling ultrasonik, Kumur Chlorhexidine 0.12% 2x1'),
  ('60000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'dr. Clarissa Wijaya, Sp.KK', '2026-11-22', '112/72 mmHg', 52.0, 36.4, 'Hiperpigmentasi Pasca Inflamasi Ringan', 'Niacinamide Serum 5%, Tabir Surya SPF 50+ PA++++'),
  ('60000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 'dr. Reza Mahendra, Sp.PK', '2026-12-01', '118/76 mmHg', 69.5, 36.6, 'Hasil Medical Check Up Dalam Batas Normal', 'Suplemen Vitamin D3 1000 IU 1x1 setelah makan'),
  ('60000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000005', 'dr. Amanda Putri', '2026-11-26', '110/70 mmHg', 54.0, 37.6, 'ISPA Ringan (Faringitis Akut)', 'Paracetamol 500mg 3x1 kp, Ambroxol 30mg 3x1, Istirahat cukup'),
  ('60000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000006', 'dr. Raka Pratama, Sp.PD', '2026-11-15', '134/84 mmHg', 76.0, 36.7, 'Diabetes Mellitus Tipe 2 Stabil', 'Metformin 500mg 2x1 sesudah makan, kontrol gula darah puasa'),
  ('60000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000008', 'drg. Nabila Kusuma', '2026-11-25', '122/80 mmHg', 70.2, 36.5, 'Karies Dentis Molar 46', 'Restorasi komposit, Asam Mefenamat 500mg bila nyeri'),
  ('60000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000010', 'dr. Bagus Setiawan, Sp.A', '2026-11-12', '95/60 mmHg', 21.4, 36.6, 'Tumbuh Kembang Baik Sesuai Kurva WHO', 'Multivitamin Sirup Anak 1x5 ml, jadwal imunisasi lanjutan')
ON CONFLICT (id) DO NOTHING;

-- Transaksi Kasir & Tagihan (10 baris)
INSERT INTO public.transactions (id, tx_code, appointment_id, patient_name, treatment_name, payment_method, amount, status, tx_date) VALUES
  ('70000000-0000-0000-0000-000000000001', 'TXN-001', '50000000-0000-0000-0000-000000000001', 'Siti Rahmawati', 'Konsultasi Spesialis Penyakit Dalam', 'QRIS', 350000, 'Lunas', '2026-12-01'),
  ('70000000-0000-0000-0000-000000000002', 'TXN-002', '50000000-0000-0000-0000-000000000002', 'Budi Santoso', 'Scaling & Polishing Gigi Ultrasonik', 'Transfer Bank', 450000, 'Menunggu', '2026-12-01'),
  ('70000000-0000-0000-0000-000000000003', 'TXN-003', '50000000-0000-0000-0000-000000000003', 'Ayu Lestari', 'Perawatan Wajah Laser Rejuvenation', 'QRIS', 950000, 'Lunas', '2026-12-01'),
  ('70000000-0000-0000-0000-000000000004', 'TXN-004', '50000000-0000-0000-0000-000000000004', 'Dimas Saputra', 'Paket Medical Check Up Lengkap', 'Asuransi', 1250000, 'Lunas', '2026-12-01'),
  ('70000000-0000-0000-0000-000000000005', 'TXN-005', '50000000-0000-0000-0000-000000000005', 'Rina Marlina', 'Konsultasi Dokter Umum & Cek Vital', 'Tunai', 150000, 'Menunggu', '2026-12-01'),
  ('70000000-0000-0000-0000-000000000006', 'TXN-006', '50000000-0000-0000-0000-000000000006', 'Hendra Wijaya', 'Konsultasi Spesialis Penyakit Dalam', 'Asuransi', 350000, 'Lunas', '2026-11-30'),
  ('70000000-0000-0000-0000-000000000007', 'TXN-007', '50000000-0000-0000-0000-000000000007', 'Dewi Anggraini', 'Konsultasi Dermatologi & Terapi Jerawat', 'QRIS', 380000, 'Gagal', '2026-11-30'),
  ('70000000-0000-0000-0000-000000000008', 'TXN-008', '50000000-0000-0000-0000-000000000008', 'Fajar Nugroho', 'Tambal Gigi Estetik Komposit', 'Transfer Bank', 550000, 'Lunas', '2026-11-29'),
  ('70000000-0000-0000-0000-000000000009', 'TXN-009', '50000000-0000-0000-0000-000000000009', 'Maya Kartika', 'Panel Cek Darah & Profil Lipid', 'QRIS', 320000, 'Menunggu', '2026-11-29'),
  ('70000000-0000-0000-0000-000000000010', 'TXN-010', '50000000-0000-0000-0000-000000000010', 'Rizky Ramadhan', 'Imunisasi Anak & Pemantauan Tumbuh Kembang', 'Tunai', 425000, 'Lunas', '2026-11-28')
ON CONFLICT (tx_code) DO NOTHING;

-- Log Aktivitas (8 baris)
INSERT INTO public.activity_logs (id, title, description, category, created_at) VALUES
  ('80000000-0000-0000-0000-000000000001', 'Pembayaran QRIS Diterima', 'Siti Rahmawati melunasi tagihan TXN-001 sebesar Rp 350.000', 'payment', NOW() - INTERVAL '12 minutes'),
  ('80000000-0000-0000-0000-000000000002', 'Janji Temu Terkonfirmasi', 'APT-1260 untuk Ayu Lestari dijadwalkan bersama dr. Clarissa Wijaya, Sp.KK', 'booking', NOW() - INTERVAL '28 minutes'),
  ('80000000-0000-0000-0000-000000000003', 'Pemeriksaan Selesai', 'dr. Reza Mahendra, Sp.PK menyelesaikan Medical Check Up Dimas Saputra', 'patient', NOW() - INTERVAL '1 hour'),
  ('80000000-0000-0000-0000-000000000004', 'Pasien Baru Terdaftar', 'Dewi Anggraini terdaftar dengan nomor rekam medis RM-2026-007', 'patient', NOW() - INTERVAL '2 hours'),
  ('80000000-0000-0000-0000-000000000005', 'Klaim Asuransi Disetujui', 'Tagihan TXN-004 atas nama Dimas Saputra sebesar Rp 1.250.000 telah Lunas', 'payment', NOW() - INTERVAL '3 hours'),
  ('80000000-0000-0000-0000-000000000006', 'Pemeliharaan Ruangan', 'Ruang Tindakan Steril (RNG-302) dijadwalkan untuk sterilisasi rutin', 'system', NOW() - INTERVAL '4 hours'),
  ('80000000-0000-0000-0000-000000000007', 'Janji Temu Baru', 'APT-1262 diajukan oleh Rina Marlina untuk Poli Umum Anggrek', 'booking', NOW() - INTERVAL '5 hours'),
  ('80000000-0000-0000-0000-000000000008', 'Sinkronisasi Sistem Klinik', 'Database CareFlow Medical berhasil diperbarui dan siap digunakan', 'system', NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;
