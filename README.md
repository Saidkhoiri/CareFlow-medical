# 🏥 CareFlow Medical — Clinic & Healthcare Management System

**CareFlow Medical** adalah aplikasi dashboard manajemen klinik modern berbahasa Indonesia untuk mendigitalisasi operasional harian fasilitas kesehatan—mulai dari registrasi pasien, jadwal konsultasi dokter, rekam medis elektronik, tagihan kasir otomatis, hingga ekspor laporan keuangan PDF resmi.

## ✨ Fitur Utama

* 📊 **Dashboard & Analitik Real-Time:** Ringkasan KPI klinik (omzet lunas, total kunjungan, rata-rata transaksi, tingkat pembatalan) serta grafik tren pendapatan dan distribusi kunjungan.

* 🩺 **Manajemen Dokter & Tenaga Medis:** Direktori dokter dengan pembaruan status praktik langsung (*Tersedia*, *Sedang Praktik*, *Offline*) dan avatar ilustrasi dinamis sesuai jenis kelamin.

* 🧑‍⚕️ **Data Pasien & Rekam Medis:** Pendaftaran pasien dengan nomor Rekam Medis (`RM`) otomatis serta pencatatan diagnosis, tanda vital, dan resep pemeriksaan.

* 📅 **Janji Temu & Kasir Otomatis:** Pembuatan jadwal konsultasi yang otomatis menerbitkan invoice tagihan di modul Kasir hingga konfirmasi pelunasan pembayaran.

* 🚪 **Pemantauan Ruang Poli:** Monitoring status dan tingkat okupansi setiap unit ruang pemeriksaan.

* 🖨️ **Laporan Eksekutif Multi-Format:** Ekspor rekap keuangan dalam format **CSV**, **Excel**, maupun **Cetak / Ekspor PDF Resmi** lengkap dengan kop surat klinik dan kolom pengesahan.

## 🔄 Alur Operasional Sistem

```
[1. Registrasi Pasien] ──▶ Nomor Rekam Medis (RM) dibuat
         │
         ▼
[2. Buat Janji Temu]   ──▶ Pilih Pasien, Dokter, Layanan, Poli & Metode Bayar
         │
         ├──▶ [3. Pemeriksaan & Rekam Medis] ──▶ Input diagnosis, tanda vital & resep
         │
         └──▶ [4. Kasir & Tagihan Otomatis]  ──▶ Verifikasi pembayaran (Lunas)
                                                         │
                                                         ▼
                                            [5. Laporan & Ekspor PDF Resmi]

```

## 🛠️ Tech Stack

* **Frontend:** React (Vite), Tailwind CSS, Framer Motion, Recharts, Lucide React

* **Backend & Database:** Supabase (PostgreSQL & Realtime) dengan *fallback* penyimpanan lokal (`localStorage`) agar tetap berjalan lancar secara *offline*

## 🚀 Cara Menjalankan Proyek

1. **Clone repositori & masuk ke folder proyek:**

   ```
   git clone https://github.com/username-kamu/careflow-medical.git
   cd careflow-medical
   
   ```

2. **Instal dependensi:**

   ```
   npm install
   
   ```

3. **Konfigurasi Supabase *(opsional)*:**
   Buat file `.env` di root proyek dan isi kredensial Supabase kamu:

   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   
   ```

   > *Jika `.env` tidak diisi, aplikasi otomatis berjalan menggunakan data demo lokal (`localStorage`).*

4. **Jalankan server pengembangan:**

   ```
   npm run dev
   
   ```

   Akses aplikasi melalui browser di `http://localhost:5173`.

## 🔐 Simulasi Peran Pengguna

* **Admin Klinik:** Akses penuh ke seluruh modul, manajemen data master, reset data demo, dan laporan eksekutif.

* **Dokter:** Memantau jadwal praktik, memperbarui status praktik, dan mengisi rekam medis pasien.

* **Resepsionis & Kasir:** Mendaftarkan pasien, menjadwalkan janji temu, dan mengonfirmasi pembayaran tagihan.