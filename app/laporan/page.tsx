"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import BottomNav from "@/components/BottomNav";
import {
  CategoryIconBadge,
  getCategoryMeta,
} from "@/components/CategoryIcon";
import { useAuth } from "@/context/AuthContext";
import { formatBulanTahun, formatRupiah } from "@/lib/format";
import { api } from "@/services/api";
import { Transaction } from "@/types";

type ReportTab = "mingguan" | "bulanan";

const WEEK_DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const emptySubscribe = () => () => {};

export default function LaporanPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [tab, setTab] = useState<ReportTab>("mingguan");
  const [year, setYear] = useState(2025);
  const [monthIdx, setMonthIdx] = useState(4); // Mei 2025 (0-indexed)
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    let cancelled = false;
    (async () => {
      const res = await api.getTransactions(user.user_id, "pengeluaran");
      if (!cancelled && res.success && res.data) {
        setTransactions(res.data.transactions);
        if (res.data.transactions.length > 0) {
          const latest = res.data.transactions[0].tanggal;
          const [y, m] = latest.split("-").map(Number);
          if (y && m) {
            setYear(y);
            setMonthIdx(m - 1);
          }
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoading, user, router]);

  const monthPrefix = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;

  const monthlyExpenses = useMemo(() => {
    return transactions.filter((t) => t.tanggal.startsWith(monthPrefix));
  }, [transactions, monthPrefix]);

  const totalBulan = useMemo(
    () => monthlyExpenses.reduce((acc, t) => acc + Number(t.nominal), 0),
    [monthlyExpenses]
  );

  const budgetHarian = user?.budget_harian || 50000;

  // Agregasi Mingguan (Sen - Min)
  const weeklyBarData = useMemo(() => {
    const sums = [0, 0, 0, 0, 0, 0, 0];
    monthlyExpenses.forEach((tx) => {
      const d = new Date(`${tx.tanggal}T00:00:00`);
      const jsDay = d.getDay(); // 0=Min, 1=Sen, ...
      const idx = jsDay === 0 ? 6 : jsDay - 1;
      sums[idx] += Number(tx.nominal);
    });

    return WEEK_DAYS.map((day, idx) => ({
      day,
      total: sums[idx],
      overBudget: sums[idx] > budgetHarian,
    }));
  }, [monthlyExpenses, budgetHarian]);

  // Agregasi Kategori untuk Donat & Rincian
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    monthlyExpenses.forEach((tx) => {
      const current = map.get(tx.kategori) || 0;
      map.set(tx.kategori, current + Number(tx.nominal));
    });

    const list = Array.from(map.entries())
      .map(([kategori, total]) => {
        const meta = getCategoryMeta(kategori);
        const pct = totalBulan > 0 ? Math.round((total / totalBulan) * 100) : 0;
        return {
          kategori,
          total,
          pct,
          color: meta.colorHex,
        };
      })
      .sort((a, b) => b.total - a.total);

    return list;
  }, [monthlyExpenses, totalBulan]);

  const topCategory = categoryBreakdown[0];

  const handlePrevMonth = () => {
    if (monthIdx === 0) {
      setMonthIdx(11);
      setYear((y) => y - 1);
    } else {
      setMonthIdx((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (monthIdx === 11) {
      setMonthIdx(0);
      setYear((y) => y + 1);
    } else {
      setMonthIdx((m) => m + 1);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">
        Memuat laporan keuangan...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]/60 px-5 pt-6 pb-8">
      <header className="mb-4">
        <h1 className="text-xl font-extrabold text-gray-900 text-center">
          Laporan
        </h1>
      </header>

      {/* Toggle Mingguan / Bulanan */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-gray-100 mb-4">
        <button
          type="button"
          onClick={() => setTab("mingguan")}
          className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            tab === "mingguan"
              ? "bg-[#86EFAC] text-green-950 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Mingguan
        </button>
        <button
          type="button"
          onClick={() => setTab("bulanan")}
          className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            tab === "bulanan"
              ? "bg-[#86EFAC] text-green-950 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Bulanan
        </button>
      </div>

      {/* Pemilih Bulan */}
      <div className="flex items-center justify-center gap-5 mb-5">
        <button
          type="button"
          onClick={handlePrevMonth}
          aria-label="Bulan sebelumnya"
          className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-sm font-extrabold text-gray-900 min-w-[110px] text-center">
          {formatBulanTahun(year, monthIdx)}
        </span>
        <button
          type="button"
          onClick={handleNextMonth}
          aria-label="Bulan berikutnya"
          className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Chart Card */}
      <section className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm mb-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-gray-500 font-medium">
              {tab === "mingguan"
                ? "Pengeluaran Harian (Sen–Min)"
                : "Total Pengeluaran Bulan Ini"}
            </p>
            <p className="text-lg font-extrabold text-gray-900 mt-0.5">
              {formatRupiah(totalBulan)}
            </p>
          </div>
          {tab === "mingguan" && (
            <div className="flex flex-col items-end gap-1 text-[10px] font-semibold">
              <span className="inline-flex items-center gap-1 text-green-700">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#86EFAC]" />
                Aman (&le; {formatRupiah(budgetHarian)})
              </span>
              <span className="inline-flex items-center gap-1 text-red-600">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#FCA5A5]" />
                Melebihi Budget
              </span>
            </div>
          )}
        </div>

        {!mounted ? (
          <div className="h-56 flex items-center justify-center text-xs text-gray-400">
            Menyiapkan grafik...
          </div>
        ) : tab === "mingguan" ? (
          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyBarData}
                margin={{ top: 10, right: 4, left: -18, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F3F4F6"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#6B7280", fontWeight: 600 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#9CA3AF" }}
                  tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
                />
                <Tooltip
                  formatter={(val) => [
                    formatRupiah(Number(val)),
                    "Pengeluaran",
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E5E7EB",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="total" radius={[8, 8, 4, 4]} maxBarSize={32}>
                  {weeklyBarData.map((entry, idx) => (
                    <Cell
                      key={`bar-${idx}`}
                      fill={entry.overBudget ? "#FCA5A5" : "#86EFAC"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : categoryBreakdown.length === 0 ? (
          <div className="h-56 flex items-center justify-center text-xs text-gray-400">
            Belum ada pengeluaran di bulan {formatBulanTahun(year, monthIdx)}.
          </div>
        ) : (
          <div className="w-full h-60 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  dataKey="total"
                  nameKey="kategori"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={3}
                >
                  {categoryBreakdown.map((entry, idx) => (
                    <Cell key={`pie-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val) => formatRupiah(Number(val))}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E5E7EB",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {topCategory && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-extrabold text-gray-900 leading-none">
                  {topCategory.pct}%
                </span>
                <span className="text-xs font-semibold text-gray-500 mt-1">
                  {topCategory.kategori}
                </span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Rincian Kategori */}
      <section>
        <h2 className="text-sm font-bold text-gray-900 mb-3">
          Rincian Kategori
        </h2>
        {categoryBreakdown.length === 0 ? (
          <div className="bg-white rounded-2xl p-5 text-center text-xs text-gray-400 border border-gray-100">
            Tidak ada rincian pengeluaran untuk bulan ini.
          </div>
        ) : (
          <div className="space-y-2.5">
            {categoryBreakdown.map((item) => (
              <div
                key={item.kategori}
                className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <CategoryIconBadge kategori={item.kategori} size="sm" />
                  <div>
                    <p className="text-sm font-bold text-gray-900">
                      {item.kategori}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {item.pct}% dari total pengeluaran
                    </p>
                  </div>
                </div>
                <p className="text-sm font-extrabold text-gray-900">
                  {formatRupiah(item.total)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <BottomNav />
    </div>
  );
}
