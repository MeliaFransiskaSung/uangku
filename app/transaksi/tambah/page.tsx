"use client";

import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Calendar, FileText } from "lucide-react";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "@/components/CategoryIcon";
import { useAuth } from "@/context/AuthContext";
import {
  formatInputRupiah,
  formatRupiah,
  getTodayISO,
  parseInputRupiah,
} from "@/lib/format";
import { api } from "@/services/api";
import { TransactionType } from "@/types";

const emptySubscribe = () => () => {};

export default function TambahTransaksiPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const defaultDate = useSyncExternalStore(
    emptySubscribe,
    getTodayISO,
    () => ""
  );

  const [mode, setMode] = useState<TransactionType>("pengeluaran");
  const [kategori, setKategori] = useState("Makanan");
  const [nominalText, setNominalText] = useState("");
  const [draftTanggal, setDraftTanggal] = useState<string | null>(null);
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [warningMsg, setWarningMsg] = useState("");

  const tanggal = draftTanggal ?? defaultDate;

  const [totalPengeluaranBulan, setTotalPengeluaranBulan] = useState(0);
  const [totalPemasukanBulan, setTotalPemasukanBulan] = useState(0);

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
      return;
    }
    if (user) {
      api.getDashboard(user.user_id).then((res) => {
        if (res.success && res.data) {
          setTotalPengeluaranBulan(res.data.pengeluaran_bulan_ini);
          setTotalPemasukanBulan(res.data.pemasukan_bulan_ini);
        }
      });
    }
  }, [isLoading, user, router]);

  const handleModeChange = (nextMode: TransactionType) => {
    setMode(nextMode);
    setKategori(nextMode === "pengeluaran" ? "Makanan" : "Uang Saku");
    setError("");
  };

  const categories =
    mode === "pengeluaran" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const nominal = parseInputRupiah(nominalText);
    if (nominal <= 0) {
      setError("Masukkan nominal lebih dari Rp0.");
      return;
    }

    setSaving(true);
    setError("");
    setWarningMsg("");

    try {
      const res = await api.addTransaction({
        user_id: user.user_id,
        tipe: mode,
        kategori,
        nominal,
        tanggal,
        catatan,
      });

      if (!res.success) {
        setError(res.error || "Gagal menyimpan transaksi.");
        return;
      }

      if (res.data?.warning_created) {
        setWarningMsg(
          "Peringatan: Pengeluaran hari ini sudah melebihi 80% budget harianmu!"
        );
        setTimeout(() => {
          router.push("/dashboard");
        }, 1400);
      } else {
        router.push("/dashboard");
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">
        Memuat...
      </div>
    );
  }

  return (
    <div className="min-h-screen -mb-24 bg-white px-5 pt-6 pb-10 lg:mb-0 lg:px-8 lg:pt-8">
      {/* Top Bar */}
      <header className="flex items-center justify-between mb-5">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Kembali"
          className="w-10 h-10 rounded-2xl bg-[#F8F9FA] border border-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-100 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-extrabold text-gray-900">
          {mode === "pengeluaran" ? "Tambah Pengeluaran" : "Tambah Pemasukan"}
        </h1>
        <div className="w-10" />
      </header>

      {/* Toggle Pill Pengeluaran / Pemasukan */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-gray-100 mb-5">
        <button
          type="button"
          onClick={() => handleModeChange("pengeluaran")}
          className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            mode === "pengeluaran"
              ? "bg-[#FCA5A5] text-red-950 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => handleModeChange("pemasukan")}
          className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            mode === "pemasukan"
              ? "bg-[#86EFAC] text-green-950 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Pemasukan
        </button>
      </div>

      {/* Banner Total Bulan Ini */}
      {mode === "pengeluaran" ? (
        <div className="rounded-2xl bg-gradient-to-r from-[#FCA5A5] to-[#FECACA] p-4 mb-6 shadow-sm">
          <p className="text-xs font-semibold text-red-950/75">
            Total Bulan Ini
          </p>
          <p className="text-2xl font-extrabold text-red-950 mt-1">
            {formatRupiah(totalPengeluaranBulan)}
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-gradient-to-r from-[#86EFAC] to-[#A7F3D0] p-4 mb-6 shadow-sm">
          <p className="text-xs font-semibold text-green-950/75">
            Total Pemasukan
          </p>
          <p className="text-2xl font-extrabold text-green-950 mt-1">
            {formatRupiah(totalPemasukanBulan)}
          </p>
        </div>
      )}

      {/* Grid Pilihan Kategori */}
      <section className="mb-6">
        <p className="text-xs font-bold text-gray-700 mb-3">Pilih Kategori</p>
        <div
          className={`grid ${
            mode === "pengeluaran" ? "grid-cols-5" : "grid-cols-4"
          } gap-2`}
        >
          {categories.map((cat) => {
            const Icon = cat.icon;
            const active = kategori === cat.label;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => setKategori(cat.label)}
                className="flex flex-col items-center gap-1.5 cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                    cat.bgClass
                  } ${cat.textClass} ${
                    active
                      ? mode === "pengeluaran"
                        ? "ring-2 ring-offset-2 ring-[#EF4444] scale-105"
                        : "ring-2 ring-offset-2 ring-[#22C55E] scale-105"
                      : "opacity-80 hover:opacity-100"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[10px] font-semibold text-center leading-tight ${
                    active ? "text-gray-900 font-bold" : "text-gray-500"
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-[#FECACA] text-[#EF4444] text-xs font-semibold">
          {error}
        </div>
      )}

      {warningMsg && (
        <div className="mb-4 p-3.5 rounded-2xl bg-[#FECACA] border border-[#FCA5A5] text-red-900 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0" />
          <span>{warningMsg}</span>
        </div>
      )}

      {/* Form Input */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Nominal
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-gray-500">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              required
              value={nominalText}
              onChange={(e) => setNominalText(formatInputRupiah(e.target.value))}
              placeholder="25.000"
              className="w-full pl-10 pr-4 py-3 text-base font-extrabold text-gray-900 bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Tanggal
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              required
              value={tanggal}
              onChange={(e) => setDraftTanggal(e.target.value)}
              className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Catatan (Opsional)
          </label>
          <div className="relative">
            <FileText className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder={
                mode === "pengeluaran"
                  ? "Contoh: Makan siang warung soto"
                  : "Contoh: Kiriman orang tua"
              }
              className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] active:scale-[0.99] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-green-500/20 transition-all cursor-pointer mt-2"
        >
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </form>
    </div>
  );
}
