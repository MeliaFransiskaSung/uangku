"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Download,
  HelpCircle,
  History,
  LifeBuoy,
  LogOut,
  Settings,
  X,
} from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { useAuth } from "@/context/AuthContext";
import {
  formatInputRupiah,
  formatRupiah,
  parseInputRupiah,
} from "@/lib/format";
import { api } from "@/services/api";
import { SavingsData } from "@/types";

export default function AkunPage() {
  const router = useRouter();
  const { user, isLoading, updateUser, logout } = useAuth();

  const [savings, setSavings] = useState<SavingsData | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  // Form Pengaturan Akun
  const [nama, setNama] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [budgetText, setBudgetText] = useState("");
  const [targetText, setTargetText] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    (async () => {
      const res = await api.getSavings(user.user_id);
      if (!cancelled && res.success && res.data) {
        setSavings(res.data);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoading, user, router]);

  const openEditModal = () => {
    if (!user) return;
    setNama(user.nama);
    setLokasi(user.lokasi);
    setBudgetText(
      user.budget_harian ? user.budget_harian.toLocaleString("id-ID") : ""
    );
    setTargetText(
      user.target_tabungan
        ? user.target_tabungan.toLocaleString("id-ID")
        : "1.000.000"
    );
    setEditOpen(true);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      const budget = parseInputRupiah(budgetText);
      const target = parseInputRupiah(targetText);
      const res = await api.setupBudget({
        user_id: user.user_id,
        nama,
        lokasi,
        budget_harian: budget,
        target_tabungan: target,
      });
      if (res.success && res.data?.user) {
        updateUser(res.data.user);
        const savRes = await api.getSavings(user.user_id);
        if (savRes.success && savRes.data) {
          setSavings(savRes.data);
        }
        setEditOpen(false);
        showToast("Pengaturan akun berhasil diperbarui!");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleExportCsv = async () => {
    if (!user) return;
    const res = await api.getTransactions(user.user_id, "semua");
    const list = res.data?.transactions || [];
    const header = ["ID", "Tanggal", "Tipe", "Kategori", "Nominal", "Catatan"];
    const rows = list.map((t) => [
      t.id,
      t.tanggal,
      t.tipe,
      t.kategori,
      String(t.nominal),
      `"${(t.catatan || "").replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-uangku-${user.nama.toLowerCase().replace(/\s+/g, "-")}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Laporan CSV berhasil diunduh!");
  };

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">
        Memuat profil...
      </div>
    );
  }

  const target = savings?.target_tabungan ?? user.target_tabungan ?? 1000000;
  const terkumpul = savings?.total_terkumpul ?? 0;
  const pct = savings?.persentase ?? 0;

  return (
    <div className="min-h-screen bg-[#F8F9FA]/60 px-5 pt-6 pb-8">
      <header className="mb-5">
        <h1 className="text-xl font-extrabold text-gray-900 text-center">
          Profil
        </h1>
      </header>

      {toast && (
        <div className="mb-4 p-3 rounded-2xl bg-[#DCFCE7] border border-[#A7F3D0] text-green-900 text-xs font-bold text-center">
          {toast}
        </div>
      )}

      {/* Avatar & Identitas */}
      <section className="flex flex-col items-center text-center mb-6">
        <div className="w-24 h-24 rounded-full bg-[#DCFCE7] border-4 border-white shadow-md flex items-center justify-center overflow-hidden mb-3">
          {/* Ilustrasi avatar ramah pengguna */}
          <svg viewBox="0 0 96 96" className="w-full h-full">
            <rect width="96" height="96" fill="#DCFCE7" />
            <circle cx="48" cy="38" r="18" fill="#FDBA74" />
            <path
              d="M28 40 C28 22, 68 22, 68 40 C66 28, 30 28, 28 40 Z"
              fill="#1F2937"
            />
            <circle cx="42" cy="38" r="2.2" fill="#111827" />
            <circle cx="54" cy="38" r="2.2" fill="#111827" />
            <path
              d="M43 45 Q48 49 53 45"
              fill="none"
              stroke="#9A3412"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M22 88 C22 68, 74 68, 74 88 Z"
              fill="#22C55E"
            />
          </svg>
        </div>
        <h2 className="text-lg font-extrabold text-gray-900">{user.nama}</h2>
        <p className="text-xs font-medium text-gray-500 mt-0.5">
          {user.lokasi || "Mahasiswa · Yogyakarta"}
        </p>
      </section>

      {/* Kartu Hijau Ringkasan Target Tabungan */}
      <section className="rounded-2xl bg-gradient-to-br from-[#A7F3D0] to-[#86EFAC] p-4 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold text-green-950/75">
            Target Tabungan
          </span>
          <span className="text-xs font-extrabold text-green-950 bg-white/70 px-2 py-0.5 rounded-full">
            {pct}%
          </span>
        </div>
        <p className="text-xl font-extrabold text-gray-900">
          {formatRupiah(target)}
        </p>
        <div className="w-full h-2.5 bg-white/80 rounded-full overflow-hidden my-2.5">
          <div
            className="h-full bg-[#22C55E] rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs font-semibold text-green-950">
          Terkumpul: {formatRupiah(terkumpul)}
        </p>
      </section>

      {/* Daftar Menu Pengaturan */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-100 mb-5 overflow-hidden">
        <Link
          href="/tabungan"
          className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#DCFCE7] text-[#22C55E] flex items-center justify-center">
              <History className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-gray-800">
              Riwayat Target
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </Link>

        <button
          type="button"
          onClick={openEditModal}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <Settings className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-gray-800">
              Pengaturan Akun
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>

        <button
          type="button"
          onClick={handleExportCsv}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Download className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-gray-800">
              Export Laporan ke CSV
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>

        <button
          type="button"
          onClick={() => setFaqOpen("pusat")}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <LifeBuoy className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-gray-800">
              Pusat Bantuan
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>

        <button
          type="button"
          onClick={() => setFaqOpen("faq")}
          className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-gray-800">
              FAQ & Bantuan
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>
      </section>

      {/* Tombol Keluar Akun */}
      <button
        type="button"
        onClick={handleLogout}
        className="w-full py-3.5 rounded-2xl border-2 border-[#FCA5A5] text-[#EF4444] hover:bg-[#FECACA]/30 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <LogOut className="w-4 h-4" />
        <span>Keluar Akun</span>
      </button>

      {/* Modal Pengaturan Akun */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-gray-900">
                Pengaturan Akun
              </h3>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Status & Lokasi
                </label>
                <input
                  type="text"
                  required
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Budget Harian (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={budgetText}
                  onChange={(e) =>
                    setBudgetText(formatInputRupiah(e.target.value))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Target Tabungan (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={targetText}
                  onChange={(e) =>
                    setTargetText(formatInputRupiah(e.target.value))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-3.5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold text-sm mt-2 cursor-pointer"
              >
                {savingProfile ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Pusat Bantuan / FAQ */}
      {faqOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-gray-900">
                {faqOpen === "pusat" ? "Pusat Bantuan" : "FAQ & Bantuan"}
              </h3>
              <button
                type="button"
                onClick={() => setFaqOpen(null)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-gray-600 leading-relaxed">
              <div className="p-3 rounded-xl bg-[#F8F9FA]">
                <p className="font-bold text-gray-900 mb-1">
                  Bagaimana cara kerja notifikasi budget harian?
                </p>
                <p>
                  Setiap kali pengeluaran hari ini melewati 80% dari budget
                  harianmu, UangKu otomatis membuat notifikasi peringatan.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-[#F8F9FA]">
                <p className="font-bold text-gray-900 mb-1">
                  Di mana data keuangan saya disimpan?
                </p>
                <p>
                  Saat variabel <code>NEXT_PUBLIC_APPS_SCRIPT_URL</code> diisi,
                  seluruh data tersimpan langsung di Google Sheets milikmu.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
