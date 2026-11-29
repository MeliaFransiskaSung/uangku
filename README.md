# UangKu — Aplikasi Manajemen Uang Saku & Pencari Makan Murah

**UangKu** adalah aplikasi web mobile-first berbasis **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Recharts**, dan **React-Leaflet (OpenStreetMap)** dengan **Google Sheets + Google Apps Script** sebagai backend REST API.

## Fitur Utama

- **Onboarding & Autentikasi**: Splash screen, login/registrasi akun, demo SSO Google/Apple, serta setup uang saku awal dan budget harian.
- **Beranda (Dashboard)**: Ringkasan sisa saldo, progress bar budget harian, menu cepat (Makan Murah, Kalkulator Cepat, Tabungan, Laporan), ringkasan pemasukan & pengeluaran bulan ini, serta daftar transaksi terbaru.
- **Transaksi & Pencatatan**: Riwayat transaksi terkelompok per tanggal dengan filter (`Semua`, `Pengeluaran`, `Pemasukan`) dan pencarian, serta formulir tambah pengeluaran/pemasukan dengan kategori warna-warni.
- **Laporan Keuangan Interaktif**:
  - **Mingguan**: Grafik batang (Recharts) pengeluaran harian Sen–Min yang otomatis menandai hari melebihi budget dengan warna merah muda pastel.
  - **Bulanan**: Grafik donat dengan persentase kategori terbesar di tengah lingkaran.
- **Target Tabungan**: Progress lingkaran persentase tabungan, riwayat setoran, dan form tambah setoran.
- **Warung Murah (Yogyakarta)**: Peta interaktif OpenStreetMap (`react-leaflet`) dengan pin lokasi warung hemat dan daftar rekomendasi lengkap dengan jarak & harga mulai.
- **Notifikasi Pintar**: Peringatan otomatis ketika pengeluaran hari ini melebihi 80% dari budget harian, tips hemat, dan info pemasukan/tabungan.
- **Profil & Export CSV**: Ringkasan target tabungan, edit profil & budget, serta export riwayat transaksi ke file `.csv`.

## Struktur Direktori

```text
uangku/
├── Code.gs                     # Backend Google Apps Script (5 sheet + seedDummyData)
├── .env.example                # Contoh environment variable
├── app/
│   ├── layout.tsx              # Frame mobile max-w-[430px] + Plus Jakarta Sans + AuthProvider
│   ├── globals.css             # Konfigurasi Tailwind v4 & Leaflet
│   ├── page.tsx                # 1. Splash Screen (/)
│   ├── login/page.tsx          # 2. Halaman Login (/login)
│   ├── register/page.tsx       #    Halaman Daftar Akun (/register)
│   ├── onboarding/
│   │   ├── uang-saku/page.tsx  # 3. Setup Uang Saku (/onboarding/uang-saku)
│   │   └── budget/page.tsx     # 4. Setup Budget Harian (/onboarding/budget)
│   ├── dashboard/page.tsx      # 5. Beranda (/dashboard)
│   ├── transaksi/
│   │   ├── page.tsx            # 6. Riwayat Transaksi (/transaksi)
│   │   └── tambah/page.tsx     # 7. Tambah Pengeluaran & Pemasukan (/transaksi/tambah)
│   ├── laporan/page.tsx        # 8. Laporan Mingguan & Bulanan (/laporan)
│   ├── tabungan/
│   │   ├── page.tsx            # 9. Target Tabungan (/tabungan)
│   │   └── tambah/page.tsx     #    Tambah Setoran (/tabungan/tambah)
│   ├── warung/page.tsx         # 10. Warung Murah + Peta OSM (/warung)
│   ├── notifikasi/page.tsx     # 11. Notifikasi (/notifikasi)
│   └── akun/page.tsx           # 12. Profil & Akun (/akun)
├── components/
│   ├── BottomNav.tsx           # Navigasi bawah 5 menu + tombol '+' tengah
│   ├── CalculatorModal.tsx     # Popup kalkulator cepat
│   ├── CategoryIcon.tsx        # Ikon & warna kategori transaksi
│   └── WarungMap.tsx           # Komponen React-Leaflet OpenStreetMap
├── context/
│   └── AuthContext.tsx         # Manajemen sesi user aktif + localStorage
├── lib/
│   └── format.ts               # Helper format Rupiah & tanggal Indonesia
├── services/
│   ├── api.ts                  # REST client ke Google Apps Script (+ demo fallback)
│   └── mockData.ts             # Data awal demo lokal (Mei 2025)
└── types/
    └── index.ts                # Definisi tipe TypeScript
```

## Setup Google Sheets & Google Apps Script

1. Buat Google Spreadsheet baru di Google Drive.
2. Buka menu **Extensions → Apps Script**.
3. Hapus kode bawaan dan salin seluruh isi file [`Code.gs`](./Code.gs) ke editor.
4. Simpan proyek, lalu pilih fungsi **`seedDummyData`** di toolbar dan klik **Run** (berikan izin akses Spreadsheet saat diminta). Ini akan otomatis membuat 5 sheet (`Users`, `Transaksi`, `Tabungan`, `Warung_Murah`, `Notifikasi`) beserta data demo.
5. Klik **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin **Web app URL** yang muncul.

## Menjalankan Proyek Secara Lokal

1. Instal dependensi:
   ```bash
   npm install
   ```
2. Salin `.env.example` menjadi `.env.local` dan isi URL Web App Apps Script:
   ```bash
   cp .env.example .env.local
   ```
   *(Catatan: Jika `NEXT_PUBLIC_APPS_SCRIPT_URL` dikosongkan, aplikasi tetap berjalan lancar menggunakan mode demo lokal berbasis `localStorage`.)*
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Buka [http://localhost:3000](http://localhost:3000) di browser.
