"use client";

import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, FileText, PiggyBank } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  formatInputRupiah,
  getTodayISO,
  parseInputRupiah,
} from "@/lib/format";
import { api } from "@/services/api";

const emptySubscribe = () => () => {};

export default function TambahSetoranPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const defaultDate = useSyncExternalStore(
    emptySubscribe,
    getTodayISO,
    () => ""
  );

  const [nominalText, setNominalText] = useState("50.000");
  const [draftTanggal, setDraftTanggal] = useState<string | null>(null);
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const tanggal = draftTanggal ?? defaultDate;

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const nominal = parseInputRupiah(nominalText);
    if (nominal <= 0) {
      setError("Masukkan nominal setoran yang valid.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const res = await api.addSaving({
        user_id: user.user_id,
        nominal_setoran: nominal,
        tanggal,
        catatan: catatan || "Setoran tabungan",
      });
      if (!res.success) {
        setError(res.error || "Gagal menyimpan setoran.");
        return;
      }
      router.push("/tabungan");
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
    <div className="min-h-screen -mb-24 flex flex-col justify-between bg-white px-5 pt-6 pb-8 lg:mx-auto lg:mb-0 lg:max-w-xl lg:px-8 lg:pt-8">
      <div>
        <header className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Kembali"
            className="w-10 h-10 rounded-2xl bg-[#F8F9FA] border border-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-extrabold text-gray-900">
            Tambah Setoran
          </h1>
          <div className="w-10" />
        </header>

        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-24 h-24 rounded-full bg-[#DCFCE7] border-4 border-[#A7F3D0] flex items-center justify-center shadow-sm mb-3">
            <PiggyBank className="w-12 h-12 text-[#22C55E]" />
          </div>
          <p className="text-xs text-gray-500">
            Sedikit demi sedikit lama-lama menjadi bukit!
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#FECACA] text-[#EF4444] text-xs font-semibold">
            {error}
          </div>
        )}

        <form id="saving-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Nominal Setoran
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
                onChange={(e) =>
                  setNominalText(formatInputRupiah(e.target.value))
                }
                placeholder="50.000"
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
                placeholder="Contoh: Sisa uang jajan minggu ini"
                className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
              />
            </div>
          </div>
        </form>
      </div>

      <div className="pt-6">
        <button
          type="submit"
          form="saving-form"
          disabled={saving}
          className="w-full py-4 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] active:scale-[0.99] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-green-500/20 transition-all cursor-pointer"
        >
          {saving ? "Menyimpan..." : "Simpan Setoran"}
        </button>
      </div>
    </div>
  );
}
