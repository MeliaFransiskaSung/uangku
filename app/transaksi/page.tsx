"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { CategoryIconBadge } from "@/components/CategoryIcon";
import { useAuth } from "@/context/AuthContext";
import { formatRupiah, formatTanggalID } from "@/lib/format";
import { api } from "@/services/api";
import { Transaction, TransactionType } from "@/types";

type FilterTab = "semua" | TransactionType;

export default function TransaksiPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filter, setFilter] = useState<FilterTab>("semua");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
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
        const res = await api.getTransactions(user.user_id, "semua");
        if (!cancelled && res.success && res.data) {
          setTransactions(res.data.transactions);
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

  const groupedTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = transactions.filter((t) => {
      if (filter !== "semua" && t.tipe !== filter) return false;
      if (!q) return true;
      return (
        t.kategori.toLowerCase().includes(q) ||
        t.catatan.toLowerCase().includes(q) ||
        formatTanggalID(t.tanggal).toLowerCase().includes(q)
      );
    });

    const groups: { date: string; items: Transaction[] }[] = [];
    filtered.forEach((tx) => {
      const last = groups[groups.length - 1];
      if (last && last.date === tx.tanggal) {
        last.items.push(tx);
      } else {
        groups.push({ date: tx.tanggal, items: [tx] });
      }
    });
    return groups;
  }, [transactions, filter, searchQuery]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">
        Memuat riwayat transaksi...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]/60 px-5 pt-6 pb-8">
      <header className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-extrabold text-gray-900">Transaksi</h1>
        <button
          type="button"
          onClick={() => {
            setSearchOpen((prev) => !prev);
            if (searchOpen) setSearchQuery("");
          }}
          aria-label="Cari transaksi"
          className="w-10 h-10 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          {searchOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Search className="w-5 h-5" />
          )}
        </button>
      </header>

      {searchOpen && (
        <div className="mb-4 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari catatan, kategori, atau tanggal..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400"
          />
        </div>
      )}

      {/* 3 Tab Filter */}
      <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-gray-100 mb-5">
        {[
          { key: "semua" as FilterTab, label: "Semua" },
          { key: "pengeluaran" as FilterTab, label: "Pengeluaran" },
          { key: "pemasukan" as FilterTab, label: "Pemasukan" },
        ].map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Daftar Transaksi Dikelompokkan per Tanggal */}
      {fetching ? (
        <div className="bg-white rounded-2xl p-8 text-center text-xs text-gray-400 border border-gray-100">
          Memuat transaksi...
        </div>
      ) : groupedTransactions.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center text-xs text-gray-500 border border-gray-100">
          Tidak ada transaksi yang cocok dengan filter ini.
        </div>
      ) : (
        <div className="space-y-5">
          {groupedTransactions.map((group) => (
            <div key={group.date}>
              <h2 className="text-xs font-bold text-gray-500 mb-2.5 px-1">
                {formatTanggalID(group.date)}
              </h2>
              <div className="space-y-2.5">
                {group.items.map((tx) => {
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
                            {tx.kategori}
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
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <BottomNav />
    </div>
  );
}
