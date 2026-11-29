export type TransactionType = "pengeluaran" | "pemasukan";

export type NotificationType = "warning" | "info" | "success";

export interface User {
  user_id: string;
  nama: string;
  email: string;
  lokasi: string;
  uang_saku_awal: number;
  budget_harian: number;
  target_tabungan: number;
}

export interface Transaction {
  id: string;
  user_id: string;
  tipe: TransactionType;
  kategori: string;
  nominal: number;
  tanggal: string;
  catatan: string;
}

export interface SavingRecord {
  id: string;
  user_id: string;
  nominal_setoran: number;
  tanggal: string;
  catatan: string;
}

export interface Warung {
  id: string;
  nama_warung: string;
  kategori_tempat: string;
  jarak: string;
  harga_mulai: number;
  latitude: number;
  longitude: number;
  image_url: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  judul: string;
  pesan: string;
  tipe: NotificationType;
  tanggal: string;
  is_read: boolean;
}

export interface DashboardData {
  user: User;
  sisa_saldo: number;
  budget_harian: number;
  pengeluaran_hari_ini: number;
  pemasukan_bulan_ini: number;
  pengeluaran_bulan_ini: number;
  total_tabungan: number;
  unread_notifications: number;
  recent_transactions: Transaction[];
}

export interface SavingsData {
  target_tabungan: number;
  total_terkumpul: number;
  persentase: number;
  riwayat: SavingRecord[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
