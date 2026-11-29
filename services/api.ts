import { getTodayISO } from "@/lib/format";
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  INITIAL_MOCK_DB,
  LEGACY_DEMO_USER_EMAIL,
  LocalDbState,
} from "@/services/mockData";
import {
  ApiResponse,
  AppNotification,
  DashboardData,
  SavingRecord,
  SavingsData,
  Transaction,
  TransactionType,
  User,
  Warung,
} from "@/types";

const APPS_SCRIPT_URL =
  process.env.NEXT_PUBLIC_APPS_SCRIPT_URL?.trim() || "";
const MOCK_DB_STORAGE_KEY = "uangku_local_db_v1";

export function isLiveBackendConfigured(): boolean {
  return Boolean(APPS_SCRIPT_URL && APPS_SCRIPT_URL.startsWith("http"));
}

/* ============================================================================
 * HTTP Client ke Google Apps Script
 * ============================================================================ */

async function gasGet<T>(
  action: string,
  params: Record<string, string> = {}
): Promise<ApiResponse<T>> {
  const url = new URL(APPS_SCRIPT_URL);
  url.searchParams.set("action", action);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  const res = await fetch(url.toString(), {
    method: "GET",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}`);
  }
  return (await res.json()) as ApiResponse<T>;
}

async function gasPost<T>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<ApiResponse<T>> {
  // Header text/plain;charset=utf-8 wajib dipakai agar Google Apps Script
  // tidak memicu CORS preflight OPTIONS request.
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify({ action, ...payload }),
  });
  if (!res.ok) {
    throw new Error(`HTTP error ${res.status}`);
  }
  return (await res.json()) as ApiResponse<T>;
}

/* ============================================================================
 * Local Demo DB Fallback (aktif otomatis jika NEXT_PUBLIC_APPS_SCRIPT_URL kosong)
 * ============================================================================ */

function readLocalDb(): LocalDbState {
  if (typeof window === "undefined") {
    return structuredClone(INITIAL_MOCK_DB);
  }
  const raw = window.localStorage.getItem(MOCK_DB_STORAGE_KEY);
  if (!raw) {
    const seeded = structuredClone(INITIAL_MOCK_DB);
    window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const db = JSON.parse(raw) as LocalDbState;
    let changed = false;
    for (const user of db.users) {
      if (user.user_id === DEMO_USER_ID) {
        if (user.nama === "Nadia Putri") {
          user.nama = "Melia Fransiska Sung";
          changed = true;
        }
        if (user.email === LEGACY_DEMO_USER_EMAIL) {
          user.email = DEMO_USER_EMAIL;
          changed = true;
        }
      }
    }
    if (changed) {
      window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(db));
    }
    return db;
  } catch {
    const seeded = structuredClone(INITIAL_MOCK_DB);
    window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function writeLocalDb(db: LocalDbState): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(db));
  }
}

function stripPassword(user: User & { password?: string }): User {
  const { password: _pwd, ...safe } = user;
  void _pwd;
  return safe;
}

/* ============================================================================
 * Public API Service
 * ============================================================================ */

export const api = {
  async register(payload: {
    nama: string;
    email: string;
    password: string;
    lokasi?: string;
  }): Promise<ApiResponse<{ user: User }>> {
    if (isLiveBackendConfigured()) {
      return gasPost("register", payload);
    }

    const db = readLocalDb();
    const emailLower = payload.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === emailLower)) {
      return { success: false, error: "Email sudah terdaftar." };
    }

    const newUser: User & { password: string } = {
      user_id: `usr_${Date.now()}`,
      nama: payload.nama.trim(),
      email: emailLower,
      password: payload.password,
      lokasi: payload.lokasi || "Mahasiswa · Yogyakarta",
      uang_saku_awal: 0,
      budget_harian: 0,
      target_tabungan: 1000000,
    };

    db.users.push(newUser);
    db.notifications.unshift({
      id: `ntf_${Date.now()}`,
      user_id: newUser.user_id,
      judul: "Tips Hemat",
      pesan:
        "Selamat bergabung di UangKu! Catat setiap pengeluaran kecil agar uang sakumu tetap aman hingga akhir bulan.",
      tipe: "info",
      tanggal: getTodayISO(),
      is_read: false,
    });
    writeLocalDb(db);

    return { success: true, data: { user: stripPassword(newUser) } };
  },

  async login(payload: {
    email?: string;
    password?: string;
    provider?: "google" | "apple";
  }): Promise<ApiResponse<{ user: User }>> {
    if (isLiveBackendConfigured()) {
      return gasPost("login", payload);
    }

    const db = readLocalDb();
    if (payload.provider) {
      const demo = db.users[0];
      return { success: true, data: { user: stripPassword(demo) } };
    }

    const emailLower = (payload.email || "").trim().toLowerCase();
    const found = db.users.find(
      (u) =>
        u.email.toLowerCase() === emailLower && u.password === payload.password
    );
    if (!found) {
      return { success: false, error: "Email atau password salah." };
    }
    return { success: true, data: { user: stripPassword(found) } };
  },

  async setupBudget(payload: {
    user_id: string;
    uang_saku_awal?: number;
    budget_harian?: number;
    target_tabungan?: number;
    nama?: string;
    lokasi?: string;
  }): Promise<ApiResponse<{ user: User }>> {
    if (isLiveBackendConfigured()) {
      return gasPost("setup_budget", payload);
    }

    const db = readLocalDb();
    let idx = db.users.findIndex((u) => u.user_id === payload.user_id);
    if (idx === -1 && typeof window !== "undefined") {
      const rawActiveUser = window.localStorage.getItem("uangku_active_user");
      if (rawActiveUser) {
        try {
          const activeUser = JSON.parse(rawActiveUser) as User;
          if (activeUser.user_id === payload.user_id) {
            db.users.push({
              ...activeUser,
              password: "",
            });
            idx = db.users.length - 1;
            writeLocalDb(db);
          }
        } catch {
          // Sesi aktif tidak valid; biarkan validasi user di bawah.
        }
      }
    }
    if (idx === -1) {
      return { success: false, error: "User tidak ditemukan." };
    }

    if (payload.uang_saku_awal !== undefined) {
      db.users[idx].uang_saku_awal = Number(payload.uang_saku_awal);
    }
    if (payload.budget_harian !== undefined) {
      db.users[idx].budget_harian = Number(payload.budget_harian);
    }
    if (payload.target_tabungan !== undefined) {
      db.users[idx].target_tabungan = Number(payload.target_tabungan);
    }
    if (payload.nama !== undefined) {
      db.users[idx].nama = payload.nama;
    }
    if (payload.lokasi !== undefined) {
      db.users[idx].lokasi = payload.lokasi;
    }

    writeLocalDb(db);
    return { success: true, data: { user: stripPassword(db.users[idx]) } };
  },

  async getDashboard(userId: string): Promise<ApiResponse<DashboardData>> {
    if (isLiveBackendConfigured()) {
      return gasGet("get_dashboard", { user_id: userId });
    }

    const db = readLocalDb();
    const user = db.users.find((u) => u.user_id === userId);
    if (!user) {
      return { success: false, error: "User tidak ditemukan." };
    }

    const userTx = db.transactions
      .filter((t) => t.user_id === userId)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

    const totalPemasukan = userTx
      .filter((t) => t.tipe === "pemasukan")
      .reduce((acc, t) => acc + Number(t.nominal), 0);
    const totalPengeluaran = userTx
      .filter((t) => t.tipe === "pengeluaran")
      .reduce((acc, t) => acc + Number(t.nominal), 0);

    const today = getTodayISO();
    const currentMonthPrefix = today.slice(0, 7);

    let pemasukanBulanIni = userTx
      .filter(
        (t) =>
          t.tipe === "pemasukan" && t.tanggal.startsWith(currentMonthPrefix)
      )
      .reduce((acc, t) => acc + Number(t.nominal), 0);
    let pengeluaranBulanIni = userTx
      .filter(
        (t) =>
          t.tipe === "pengeluaran" && t.tanggal.startsWith(currentMonthPrefix)
      )
      .reduce((acc, t) => acc + Number(t.nominal), 0);

    if (
      pemasukanBulanIni === 0 &&
      pengeluaranBulanIni === 0 &&
      userTx.length > 0
    ) {
      pemasukanBulanIni = totalPemasukan;
      pengeluaranBulanIni = totalPengeluaran;
    }

    let pengeluaranHariIni = userTx
      .filter((t) => t.tipe === "pengeluaran" && t.tanggal === today)
      .reduce((acc, t) => acc + Number(t.nominal), 0);

    // Jika demo user belum punya transaksi hari ini, tampilkan tanggal terakhir sebagai acuan visual budget
    if (pengeluaranHariIni === 0 && userTx.length > 0) {
      const latestExpense = userTx.find((t) => t.tipe === "pengeluaran");
      if (latestExpense) {
        pengeluaranHariIni = userTx
          .filter(
            (t) =>
              t.tipe === "pengeluaran" && t.tanggal === latestExpense.tanggal
          )
          .reduce((acc, t) => acc + Number(t.nominal), 0);
      }
    }

    const totalTabungan = db.savings
      .filter((s) => s.user_id === userId)
      .reduce((acc, s) => acc + Number(s.nominal_setoran), 0);

    const unreadCount = db.notifications.filter(
      (n) => n.user_id === userId && !n.is_read
    ).length;

    return {
      success: true,
      data: {
        user: stripPassword(user),
        sisa_saldo:
          Number(user.uang_saku_awal) + totalPemasukan - totalPengeluaran,
        budget_harian: Number(user.budget_harian),
        pengeluaran_hari_ini: pengeluaranHariIni,
        pemasukan_bulan_ini: pemasukanBulanIni,
        pengeluaran_bulan_ini: pengeluaranBulanIni,
        total_tabungan: totalTabungan,
        unread_notifications: unreadCount,
        recent_transactions: userTx.slice(0, 5),
      },
    };
  },

  async getTransactions(
    userId: string,
    tipe?: "semua" | TransactionType
  ): Promise<ApiResponse<{ transactions: Transaction[] }>> {
    if (isLiveBackendConfigured()) {
      return gasGet("get_transactions", {
        user_id: userId,
        tipe: tipe || "semua",
      });
    }

    const db = readLocalDb();
    let list = db.transactions.filter((t) => t.user_id === userId);
    if (tipe && tipe !== "semua") {
      list = list.filter((t) => t.tipe === tipe);
    }
    list.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    return { success: true, data: { transactions: list } };
  },

  async addTransaction(payload: {
    user_id: string;
    tipe: TransactionType;
    kategori: string;
    nominal: number;
    tanggal: string;
    catatan?: string;
  }): Promise<
    ApiResponse<{ transaction: Transaction; warning_created: boolean }>
  > {
    if (isLiveBackendConfigured()) {
      return gasPost("add_transaction", payload);
    }

    const db = readLocalDb();
    const newTx: Transaction = {
      id: `trx_${Date.now()}`,
      user_id: payload.user_id,
      tipe: payload.tipe,
      kategori: payload.kategori,
      nominal: Number(payload.nominal),
      tanggal: payload.tanggal || getTodayISO(),
      catatan: payload.catatan || "",
    };

    db.transactions.unshift(newTx);

    let warningCreated = false;
    const user = db.users.find((u) => u.user_id === payload.user_id);
    const today = getTodayISO();

    if (
      payload.tipe === "pengeluaran" &&
      user &&
      user.budget_harian > 0 &&
      newTx.tanggal === today
    ) {
      const todayTotal = db.transactions
        .filter(
          (t) =>
            t.user_id === payload.user_id &&
            t.tipe === "pengeluaran" &&
            t.tanggal === today
        )
        .reduce((acc, t) => acc + Number(t.nominal), 0);

      if (todayTotal > user.budget_harian * 0.8) {
        const pct = Math.round((todayTotal / user.budget_harian) * 100);
        db.notifications.unshift({
          id: `ntf_${Date.now()}`,
          user_id: payload.user_id,
          judul: "Budget Harian Hampir Habis",
          pesan: `Pengeluaran hari ini sudah mencapai ${pct}% (Rp${todayTotal.toLocaleString("id-ID")}) dari budget harian Rp${user.budget_harian.toLocaleString("id-ID")}. Yuk rem dulu jajanmu!`,
          tipe: "warning",
          tanggal: today,
          is_read: false,
        });
        warningCreated = true;
      }
    } else if (payload.tipe === "pemasukan") {
      db.notifications.unshift({
        id: `ntf_${Date.now()}`,
        user_id: payload.user_id,
        judul: "Pemasukan Berhasil",
        pesan: `Pemasukan ${newTx.kategori} sebesar Rp${newTx.nominal.toLocaleString("id-ID")} berhasil dicatat.`,
        tipe: "success",
        tanggal: newTx.tanggal,
        is_read: false,
      });
    }

    writeLocalDb(db);
    return {
      success: true,
      data: { transaction: newTx, warning_created: warningCreated },
    };
  },

  async getSavings(userId: string): Promise<ApiResponse<SavingsData>> {
    if (isLiveBackendConfigured()) {
      return gasGet("get_savings", { user_id: userId });
    }

    const db = readLocalDb();
    const user = db.users.find((u) => u.user_id === userId);
    const target = user ? Number(user.target_tabungan || 1000000) : 1000000;
    const riwayat = db.savings
      .filter((s) => s.user_id === userId)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    const total = riwayat.reduce(
      (acc, s) => acc + Number(s.nominal_setoran),
      0
    );

    return {
      success: true,
      data: {
        target_tabungan: target,
        total_terkumpul: total,
        persentase:
          target > 0 ? Math.min(100, Math.round((total / target) * 100)) : 0,
        riwayat,
      },
    };
  },

  async addSaving(payload: {
    user_id: string;
    nominal_setoran: number;
    tanggal: string;
    catatan?: string;
  }): Promise<ApiResponse<{ saving: SavingRecord }>> {
    if (isLiveBackendConfigured()) {
      return gasPost("add_saving", payload);
    }

    const db = readLocalDb();
    const newSav: SavingRecord = {
      id: `sav_${Date.now()}`,
      user_id: payload.user_id,
      nominal_setoran: Number(payload.nominal_setoran),
      tanggal: payload.tanggal || getTodayISO(),
      catatan: payload.catatan || "Setoran tabungan",
    };
    db.savings.unshift(newSav);
    db.notifications.unshift({
      id: `ntf_${Date.now()}`,
      user_id: payload.user_id,
      judul: "Target Tabungan",
      pesan: `Setoran tabungan sebesar Rp${newSav.nominal_setoran.toLocaleString("id-ID")} berhasil ditambahkan. Terus pertahankan!`,
      tipe: "success",
      tanggal: newSav.tanggal,
      is_read: false,
    });
    writeLocalDb(db);

    return { success: true, data: { saving: newSav } };
  },

  async getWarung(q?: string): Promise<ApiResponse<{ warung: Warung[] }>> {
    if (isLiveBackendConfigured()) {
      return gasGet("get_warung", { q: q || "" });
    }

    const db = readLocalDb();
    let list = db.warung;
    if (q && q.trim()) {
      const lower = q.trim().toLowerCase();
      list = list.filter(
        (w) =>
          w.nama_warung.toLowerCase().includes(lower) ||
          w.kategori_tempat.toLowerCase().includes(lower)
      );
    }
    return { success: true, data: { warung: list } };
  },

  async getNotifications(
    userId: string
  ): Promise<ApiResponse<{ notifications: AppNotification[] }>> {
    if (isLiveBackendConfigured()) {
      return gasGet("get_notifications", { user_id: userId });
    }

    const db = readLocalDb();
    const list = db.notifications
      .filter((n) => n.user_id === userId)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
    return { success: true, data: { notifications: list } };
  },

  async markNotificationRead(id: string): Promise<ApiResponse<null>> {
    if (isLiveBackendConfigured()) {
      return gasPost("mark_notification_read", { id });
    }

    const db = readLocalDb();
    const idx = db.notifications.findIndex((n) => n.id === id);
    if (idx !== -1) {
      db.notifications[idx].is_read = true;
      writeLocalDb(db);
    }
    return { success: true };
  },
};
