"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, PiggyBank, Plus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatRupiah, formatTanggalID } from "@/lib/format";
import { api } from "@/services/api";
import { SavingsData } from "@/types";

export default function TabunganPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [savings, setSavings] = useState<SavingsData | null>(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await api.getSavings(user.user_id);
        if (!cancelled && res.success && res.data) {
          setSavings(res.data);
        }
      } finally {
        if (!cancelled) {
          setFetching(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">
        Memuat tabungan...
      </div>
    );
  }

  const target = savings?.target_tabungan ?? user.target_tabungan ?? 1000000;
  const total = savings?.total_terkumpul ?? 0;
  const pct = savings?.persentase ?? 0;

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div className="min-h-screen -mb-24 flex flex-col justify-between bg-[#F8F9FA]/60 px-5 pt-6 pb-8 lg:mb-0 lg:px-8 lg:pt-8">
      <div>
        {/* Header */}
        <header className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            aria-label="Kembali ke beranda"
            className="w-10 h-10 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-base font-extrabold text-gray-900">
            Target Tabungan
          </h1>
          <div className="w-10" />
        </header>

        {/* Kartu Hijau Target Tabungan + Circular Progress */}
        <section className="rounded-2xl bg-gradient-to-br from-[#A7F3D0] to-[#86EFAC] p-5 shadow-sm mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-green-950/75">
              Target Tabungan
            </p>
            <p className="text-2xl font-extrabold text-gray-900 mt-1">
              {formatRupiah(target)}
            </p>
            <p className="text-xs font-semibold text-green-900 mt-2">
              Terkumpul: {formatRupiah(total)}
            </p>
          </div>

          <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="8"
                opacity="0.6"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#16A34A"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-sm font-extrabold text-green-950">
              {pct}%
            </span>
          </div>
        </section>

        {/* Riwayat Setoran */}
        <section>
          <h2 className="text-sm font-bold text-gray-900 mb-3">
            Riwayat Setoran
          </h2>

          {fetching && !savings ? (
            <div className="bg-white rounded-2xl p-6 text-center text-xs text-gray-400 border border-gray-100">
              Memuat riwayat setoran...
            </div>
          ) : (savings?.riwayat.length ?? 0) === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center text-xs text-gray-500 border border-gray-100">
              Belum ada setoran tabungan. Yuk mulai menabung hari ini!
            </div>
          ) : (
            <div className="space-y-2.5">
              {savings?.riwayat.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#22C55E] flex items-center justify-center shrink-0">
                      <PiggyBank className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {formatTanggalID(item.tanggal)}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate mt-0.5">
                        {item.catatan || "Setoran tabungan"}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-extrabold text-[#22C55E] shrink-0">
                    +{formatRupiah(item.nominal_setoran)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Tombol Tambah Setoran */}
      <div className="pt-6">
        <Link
          href="/tabungan/tambah"
          className="w-full py-4 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-green-500/20 flex items-center justify-center gap-2 transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Setoran</span>
        </Link>
      </div>
    </div>
  );
}
