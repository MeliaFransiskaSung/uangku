"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lightbulb, Wallet } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/services/api";
import { formatInputRupiah, parseInputRupiah } from "@/lib/format";

export default function OnboardingUangSakuPage() {
  const router = useRouter();
  const { user, isLoading, updateUser } = useAuth();
  const [draftNominal, setDraftNominal] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login");
    }
  }, [isLoading, user, router]);

  const nominalText =
    draftNominal ??
    (user?.uang_saku_awal && user.uang_saku_awal > 0
      ? user.uang_saku_awal.toLocaleString("id-ID")
      : "1.500.000");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const nominal = parseInputRupiah(nominalText);
    if (nominal <= 0) {
      setError("Masukkan nominal uang saku yang valid.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const res = await api.setupBudget({
        user_id: user.user_id,
        uang_saku_awal: nominal,
      });
      if (!res.success || !res.data?.user) {
        setError(res.error || "Gagal menyimpan uang saku.");
        return;
      }
      updateUser({ uang_saku_awal: nominal });
      router.push("/onboarding/budget");
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen -mb-24 flex flex-col justify-between bg-white px-6 py-10 lg:mx-auto lg:mb-0 lg:max-w-xl lg:justify-center lg:px-10 lg:py-12">
      <div>
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-1.5">
            <span className="w-7 h-1.5 rounded-full bg-[#22C55E]" />
            <span className="w-4 h-1.5 rounded-full bg-gray-200" />
          </div>
          <button
            type="button"
            onClick={() => router.push("/onboarding/budget")}
            className="text-xs font-semibold text-gray-400 hover:text-gray-600"
          >
            Lewati
          </button>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-full bg-[#DCFCE7] border-4 border-[#A7F3D0] flex items-center justify-center mb-6 shadow-sm">
            <Wallet className="w-11 h-11 text-[#22C55E]" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900 leading-snug max-w-[280px]">
            Berapa uang saku yang kamu miliki?
          </h1>
          <p className="text-xs text-gray-500 mt-2">
            Saldo awal ini akan membantumu memantau sisa uang saku bulan ini.
          </p>
        </div>

        {error && (
          <div className="mt-5 p-3 rounded-xl bg-[#FECACA] text-[#EF4444] text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <form id="uang-saku-form" onSubmit={handleSubmit} className="mt-8">
          <label className="block text-xs font-semibold text-gray-600 mb-2">
            Nominal Uang Saku
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-bold text-gray-500">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={nominalText}
              onChange={(e) => setDraftNominal(formatInputRupiah(e.target.value))}
              placeholder="1.500.000"
              className="w-full pl-11 pr-4 py-4 text-lg font-extrabold text-gray-900 bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
            />
          </div>
        </form>
      </div>

      <div className="space-y-4 pt-6">
        <div className="p-4 rounded-2xl bg-[#DCFCE7] border border-[#A7F3D0] flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-white/80 flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4 text-[#22C55E]" />
          </div>
          <p className="text-xs text-green-900 leading-relaxed">
            <strong>Tips Hemat:</strong> Pisahkan minimal 10% dari uang sakumu
            di awal bulan langsung ke target tabungan agar tidak terpakai
            impulsif.
          </p>
        </div>

        <button
          type="submit"
          form="uang-saku-form"
          disabled={saving}
          className="w-full py-4 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-green-500/20 transition-all cursor-pointer"
        >
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </main>
  );
}
