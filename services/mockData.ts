import {
  AppNotification,
  SavingRecord,
  Transaction,
  User,
  Warung,
} from "@/types";

export interface LocalDbState {
  users: (User & { password: string })[];
  transactions: Transaction[];
  savings: SavingRecord[];
  warung: Warung[];
  notifications: AppNotification[];
}

export const DEMO_USER_ID = "usr_demo_001";
export const DEMO_USER_EMAIL = "meliafransiska9406@gmail.com";
export const LEGACY_DEMO_USER_EMAIL = "nadia.putri@mahasiswa.ac.id";

export const INITIAL_MOCK_DB: LocalDbState = {
  users: [
    {
      user_id: DEMO_USER_ID,
      nama: "Melia Fransiska Sung",
      email: DEMO_USER_EMAIL,
      password: "uangku123",
      lokasi: "Mahasiswa · Yogyakarta",
      uang_saku_awal: 200000,
      budget_harian: 50000,
      target_tabungan: 1000000,
    },
  ],
  transactions: [
    {
      id: "trx_01",
      user_id: DEMO_USER_ID,
      tipe: "pemasukan",
      kategori: "Uang Saku",
      nominal: 1200000,
      tanggal: "2025-05-01",
      catatan: "Uang saku bulanan dari orang tua",
    },
    {
      id: "trx_02",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Makanan",
      nominal: 15000,
      tanggal: "2025-05-11",
      catatan: "Soto Ayam Pak Sadi",
    },
    {
      id: "trx_03",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Transportasi",
      nominal: 12000,
      tanggal: "2025-05-11",
      catatan: "Bensin motor",
    },
    {
      id: "trx_04",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Nongkrong",
      nominal: 35000,
      tanggal: "2025-05-12",
      catatan: "Es kopi susu & roti bakar",
    },
    {
      id: "trx_05",
      user_id: DEMO_USER_ID,
      tipe: "pemasukan",
      kategori: "Freelance",
      nominal: 250000,
      tanggal: "2025-05-13",
      catatan: "Desain poster acara kampus",
    },
    {
      id: "trx_06",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Makanan",
      nominal: 55000,
      tanggal: "2025-05-13",
      catatan: "Mie Gacoan & traktir teman",
    },
    {
      id: "trx_07",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Belanja",
      nominal: 45000,
      tanggal: "2025-05-14",
      catatan: "Alat tulis & print skripsi",
    },
    {
      id: "trx_08",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Makanan",
      nominal: 15000,
      tanggal: "2025-05-15",
      catatan: "Nasi Padang",
    },
    {
      id: "trx_09",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Transportasi",
      nominal: 15000,
      tanggal: "2025-05-15",
      catatan: "Ojek online ke kampus",
    },
    {
      id: "trx_10",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Makanan",
      nominal: 10000,
      tanggal: "2025-05-16",
      catatan: "Sarapan bubur ayam",
    },
    {
      id: "trx_11",
      user_id: DEMO_USER_ID,
      tipe: "pemasukan",
      kategori: "Hadiah",
      nominal: 50000,
      tanggal: "2025-05-16",
      catatan: "Cashback & hadiah kuis",
    },
    {
      id: "trx_12",
      user_id: DEMO_USER_ID,
      tipe: "pengeluaran",
      kategori: "Lainnya",
      nominal: 25000,
      tanggal: "2025-05-16",
      catatan: "Paket data mingguan",
    },
  ],
  savings: [
    {
      id: "sav_01",
      user_id: DEMO_USER_ID,
      nominal_setoran: 150000,
      tanggal: "2025-05-02",
      catatan: "Sisihan uang saku awal bulan",
    },
    {
      id: "sav_02",
      user_id: DEMO_USER_ID,
      nominal_setoran: 100000,
      tanggal: "2025-05-09",
      catatan: "Tabungan mingguan",
    },
    {
      id: "sav_03",
      user_id: DEMO_USER_ID,
      nominal_setoran: 150000,
      tanggal: "2025-05-15",
      catatan: "Bonus hasil freelance",
    },
  ],
  warung: [
    {
      id: "wrg_01",
      nama_warung: "Warung Soto Pak Marto",
      kategori_tempat: "Warung Makan",
      jarak: "0.6 km",
      harga_mulai: 10000,
      latitude: -7.7707,
      longitude: 110.3775,
      image_url:
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80",
    },
    {
      id: "wrg_02",
      nama_warung: "Cafe Kopi Klotok Mahasiswa",
      kategori_tempat: "Cafe Hemat",
      jarak: "1.2 km",
      harga_mulai: 12000,
      latitude: -7.7755,
      longitude: 110.3821,
      image_url:
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&q=80",
    },
    {
      id: "wrg_03",
      nama_warung: "Gacoan Gejayan",
      kategori_tempat: "Mie & Pedas",
      jarak: "1.5 km",
      harga_mulai: 10500,
      latitude: -7.7789,
      longitude: 110.3894,
      image_url:
        "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80",
    },
    {
      id: "wrg_04",
      nama_warung: "Burjo Borneo Pogung",
      kategori_tempat: "Warmindo 24 Jam",
      jarak: "0.4 km",
      harga_mulai: 8000,
      latitude: -7.7648,
      longitude: 110.3738,
      image_url:
        "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80",
    },
    {
      id: "wrg_05",
      nama_warung: "Warteg Bahari Sekip",
      kategori_tempat: "Prasmanan Murah",
      jarak: "0.9 km",
      harga_mulai: 9000,
      latitude: -7.7724,
      longitude: 110.3702,
      image_url:
        "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80",
    },
  ],
  notifications: [
    {
      id: "ntf_01",
      user_id: DEMO_USER_ID,
      judul: "Budget Harian Hampir Habis",
      pesan:
        "Pengeluaran hari ini sudah mencapai 85% dari budget harian Rp50.000. Yuk pilih makan di warung hemat!",
      tipe: "warning",
      tanggal: "2025-05-16",
      is_read: false,
    },
    {
      id: "ntf_02",
      user_id: DEMO_USER_ID,
      judul: "Tips Hemat",
      pesan:
        "Masak nasi sendiri di kos dan beli lauk di warteg bisa menghemat hingga Rp300.000 per bulan!",
      tipe: "info",
      tanggal: "2025-05-15",
      is_read: false,
    },
    {
      id: "ntf_03",
      user_id: DEMO_USER_ID,
      judul: "Target Tabungan",
      pesan:
        "Progress tabunganmu sudah mencapai 40% (Rp400.000 dari Rp1.000.000). Sedikit lagi setengah jalan!",
      tipe: "success",
      tanggal: "2025-05-15",
      is_read: true,
    },
    {
      id: "ntf_04",
      user_id: DEMO_USER_ID,
      judul: "Pemasukan Berhasil",
      pesan:
        "Pemasukan Hadiah sebesar Rp50.000 berhasil dicatat ke saldo UangKu.",
      tipe: "success",
      tanggal: "2025-05-16",
      is_read: true,
    },
  ],
};
