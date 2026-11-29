"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Search, Utensils } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatRupiah } from "@/lib/format";
import { api } from "@/services/api";
import { Warung } from "@/types";

const WarungMap = dynamic(() => import("@/components/WarungMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-64 rounded-2xl bg-[#DCFCE7]/50 border border-gray-200 flex items-center justify-center text-xs text-green-800 font-medium">
      Memuat peta OpenStreetMap Yogyakarta...
    </div>
  ),
});

export default function WarungMurahPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  const [query, setQuery] = useState("");
  const [warungList, setWarungList] = useState<Warung[]>([]);
  const [selectedWarung, setSelectedWarung] = useState<Warung | null>(null);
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
        const res = await api.getWarung(query);
        if (!cancelled && res.success && res.data) {
          setWarungList(res.data.warung);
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
  }, [isLoading, user, router, query]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">
        Memuat warung murah...
      </div>
    );
  }

  return (
    <div className="min-h-screen -mb-24 bg-[#F8F9FA]/60 px-5 pt-6 pb-8 lg:mb-0 lg:px-8 lg:pt-8">
      {/* Header */}
      <header className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          aria-label="Kembali ke beranda"
          className="w-10 h-10 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-center text-gray-700 hover:bg-gray-50 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-extrabold text-gray-900">Warung Murah</h1>
        <div className="w-10" />
      </header>

      {/* Kolom Pencarian */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari warung murah"
          className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 shadow-2xs"
        />
      </div>

      {/* Peta Interaktif OpenStreetMap Yogyakarta */}
      <section className="mb-5">
        <WarungMap
          warungList={warungList}
          selectedWarung={selectedWarung}
          onSelectWarung={setSelectedWarung}
        />
        <p className="text-[11px] text-gray-400 mt-1.5 flex items-center gap-1">
          <MapPin className="w-3 h-3 text-[#22C55E]" />
          <span>Menampilkan area Yogyakarta · Ketuk kartu untuk fokus peta</span>
        </p>
      </section>

      {/* Daftar Rekomendasi Warung */}
      <section>
        <h2 className="text-sm font-bold text-gray-900 mb-3">
          Rekomendasi Terdekat ({warungList.length})
        </h2>

        {fetching && warungList.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-gray-400 border border-gray-100">
            Mencari warung hemat...
          </div>
        ) : warungList.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center text-xs text-gray-500 border border-gray-100">
            Warung tidak ditemukan untuk kata kunci &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <div className="space-y-3">
            {warungList.map((w) => {
              const isSelected = selectedWarung?.id === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedWarung(w)}
                  className={`w-full text-left bg-white rounded-2xl p-3 border shadow-sm flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#22C55E] ring-2 ring-green-200"
                      : "border-gray-100 hover:border-green-200"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-16 h-16 rounded-xl bg-[#DCFCE7] overflow-hidden shrink-0 flex items-center justify-center">
                      {w.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={w.image_url}
                          alt={w.nama_warung}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Utensils className="w-6 h-6 text-[#22C55E]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {w.nama_warung}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {w.kategori_tempat}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#22C55E] mt-1">
                        <MapPin className="w-3 h-3" />
                        {w.jarak}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="block text-[10px] text-gray-400">
                      Mulai dari
                    </span>
                    <span className="text-sm font-extrabold text-gray-900">
                      {formatRupiah(w.harga_mulai)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
