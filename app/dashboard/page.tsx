"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  Calculator,
  ChevronRight,
  PiggyBank,
  Utensils,
} from "lucide-react";
import BottomNav from "@/components/BottomNav";
import CalculatorModal from "@/components/CalculatorModal";
import { CategoryIconBadge } from "@/components/CategoryIcon";
import { useAuth } from "@/context/AuthContext";
import { formatRupiah, formatTanggalID } from "@/lib/format";
import { api } from "@/services/api";
import { DashboardData } from "@/types";

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [fetching, setFetching] = useState(true);
  const [calcOpen, setCalcOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await api.getDashboard(user.user_id);
        if (!cancelled && res.success && res.data) {
          setData(res.data);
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
        Memuat UangKu...
      </div>
    );
  }

  const sisaSaldo = data?.sisa_saldo ?? user.uang_saku_awal ?? 0;
  const budgetHarian = data?.budget_harian || user.budget_harian || 50000;
  const spentToday = data?.pengeluaran_hari_ini ?? 0;
  const budgetPct =
    budgetHarian > 0
      ? Math.min(100, Math.round((spentToday / budgetHarian) * 100))
      : 0;
  const isOver80 = budgetPct > 80;

  return (
    <div className="min-h-screen bg-[#F8F9FA]/60 px-5 pt-6 pb-8">
      {/* Header */}
      <header className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 tracking-tight">
            Uangku
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Halo, <span className="font-semibold text-gray-700">{user.nama}</span> 👋
          </p>
        </div>

        <Link
          href="/notifikasi"
          aria-label="Notifikasi"
          className="relative w-10 h-10 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Bell className="w-5 h-5" />
          {(data?.unread_notifications ?? 0) > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
              {data?.unread_notifications}
            </span>
          )}
        </Link>
      </header>

      {/* Kartu Utama Hijau Pastel */}
      <section className="rounded-2xl bg-gradient-to-br from-[#A7F3D0] to-[#86EFAC] p-5 shadow-sm text-gray-900 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-green-950/75">
              Sisa Saldo
            </p>
            <p className="text-[28px] font-extrabold tracking-tight mt-1 text-gray-900">
              {fetching && !data ? "..." : formatRupiah(sisaSaldo)}
            </p>
          </div>
          <Link
            href="/onboarding/uang-saku"
            className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/70 hover:bg-white text-green-800 transition-colors"
          >
            Atur Budget
          </Link>
        </div>

        <div className="mt-5 bg-white/65 backdrop-blur-xs rounded-xl p-3">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-gray-700">Budget Harian</span>
            <span
              className={`font-bold ${
                isOver80 ? "text-[#EF4444]" : "text-green-800"
              }`}
            >
              {formatRupiah(spentToday)} / {formatRupiah(budgetHarian)}
            </span>
          </div>
          <div className="w-full h-2.5 bg-white rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOver80 ? "bg-[#EF4444]" : "bg-[#22C55E]"
              }`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
          <p className="text-[10px] text-gray-600 mt-1.5">
            {isOver80
              ? `Terpakai ${budgetPct}% — Hati-hati, hampir melewati batas harian!`
              : `Terpakai ${budgetPct}% dari batas harianmu.`}
          </p>
        </div>
      </section>

      {/* 4 Menu Cepat */}
      <section className="grid grid-cols-4 gap-3 mb-6">
        <Link
          href="/warung"
          className="flex flex-col items-center gap-1.5 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] group-hover:bg-[#A7F3D0] border border-[#A7F3D0]/70 flex items-center justify-center text-[#22C55E] shadow-sm transition-all group-active:scale-95">
            <Utensils className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-semibold text-gray-700 text-center leading-tight">
            Makan Murah
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setCalcOpen(true)}
          className="flex flex-col items-center gap-1.5 group cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] group-hover:bg-[#A7F3D0] border border-[#A7F3D0]/70 flex items-center justify-center text-[#22C55E] shadow-sm transition-all group-active:scale-95">
            <Calculator className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-semibold text-gray-700 text-center leading-tight">
            Kalkulator
          </span>
        </button>

        <Link
          href="/tabungan"
          className="flex flex-col items-center gap-1.5 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] group-hover:bg-[#A7F3D0] border border-[#A7F3D0]/70 flex items-center justify-center text-[#22C55E] shadow-sm transition-all group-active:scale-95">
            <PiggyBank className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-semibold text-gray-700 text-center leading-tight">
            Tabungan
          </span>
        </Link>

        <Link
          href="/laporan"
          className="flex flex-col items-center gap-1.5 group"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#DCFCE7] group-hover:bg-[#A7F3D0] border border-[#A7F3D0]/70 flex items-center justify-center text-[#22C55E] shadow-sm transition-all group-active:scale-95">
            <BarChart3 className="w-6 h-6" />
          </div>
          <span className="text-[11px] font-semibold text-gray-700 text-center leading-tight">
            Laporan
          </span>
        </Link>
      </section>

      {/* Ringkasan Bulan Ini */}
      <section className="mb-6">
        <h2 className="text-sm font-bold text-gray-900 mb-3">
          Ringkasan Bulan Ini
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#DCFCE7] border border-[#A7F3D0] p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-xl bg-white/80 text-[#22C55E] flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4" />
              </span>
              <span className="text-xs font-semibold text-green-900">
                Pemasukan
              </span>
            </div>
            <p className="text-base font-extrabold text-green-950">
              {formatRupiah(data?.pemasukan_bulan_ini ?? 0)}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FECACA]/85 border border-[#FCA5A5] p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-7 h-7 rounded-xl bg-white/80 text-[#EF4444] flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </span>
              <span className="text-xs font-semibold text-red-900">
                Pengeluaran
              </span>
            </div>
            <p className="text-base font-extrabold text-red-950">
              {formatRupiah(data?.pengeluaran_bulan_ini ?? 0)}
            </p>
          </div>
        </div>
      </section>

      {/* Transaksi Terbaru */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-gray-900">Transaksi Terbaru</h2>
          <Link
            href="/transaksi"
            className="text-xs font-semibold text-[#22C55E] inline-flex items-center gap-0.5 hover:underline"
          >
            <span>Lihat Semua</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-2.5">
          {fetching && !data ? (
            <div className="bg-white rounded-2xl p-6 text-center text-xs text-gray-400 border border-gray-100">
              Memuat transaksi terbaru...
            </div>
          ) : (data?.recent_transactions?.length ?? 0) === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center border border-gray-100">
              <p className="text-xs text-gray-500">
                Belum ada transaksi tercatat.
              </p>
              <Link
                href="/transaksi/tambah"
                className="inline-block mt-2 text-xs font-bold text-[#22C55E]"
              >
                + Tambah Transaksi Pertamamu
              </Link>
            </div>
          ) : (
            data?.recent_transactions.map((tx) => {
              const isIncome = tx.tipe === "pemasukan";
              return (
                <div
                  key={tx.id}
                  className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIconBadge kategori={tx.kategori} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {tx.catatan || tx.kategori}
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {tx.kategori} · {formatTanggalID(tx.tanggal)}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`text-sm font-extrabold shrink-0 ${
                      isIncome ? "text-[#22C55E]" : "text-[#EF4444]"
                    }`}
                  >
                    {isIncome ? "+" : "-"}
                    {formatRupiah(tx.nominal)}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </section>

      <CalculatorModal open={calcOpen} onClose={() => setCalcOpen(false)} />
      <BottomNav />
    </div>
  );
}
