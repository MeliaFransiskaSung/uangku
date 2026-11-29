"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatTanggalSingkat } from "@/lib/format";
import { api } from "@/services/api";
import { AppNotification } from "@/types";

export default function NotifikasiPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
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
        const res = await api.getNotifications(user.user_id);
        if (!cancelled && res.success && res.data) {
          setNotifications(res.data.notifications);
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

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    await api.markNotificationRead(id);
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-gray-400">
        Memuat notifikasi...
      </div>
    );
  }

  return (
    <div className="min-h-screen -mb-24 bg-white px-5 pt-6 pb-8 lg:mb-0 lg:px-8 lg:pt-8">
      <header className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => router.push("/dashboard")}
          aria-label="Kembali ke beranda"
          className="w-10 h-10 rounded-2xl bg-[#F8F9FA] border border-gray-100 flex items-center justify-center text-gray-700 hover:bg-gray-100 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-extrabold text-gray-900">Notifikasi</h1>
        <div className="w-10" />
      </header>

      {fetching ? (
        <div className="p-8 text-center text-xs text-gray-400">
          Memuat notifikasi...
        </div>
      ) : notifications.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#F8F9FA] text-center text-xs text-gray-500">
          Belum ada notifikasi saat ini.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => {
            const style =
              notif.tipe === "warning"
                ? {
                    card: "bg-[#FECACA]/90 border-[#FCA5A5]",
                    iconBg: "bg-white/80 text-[#EF4444]",
                    title: "text-red-950",
                    body: "text-red-900/90",
                    Icon: AlertTriangle,
                  }
                : notif.tipe === "info"
                ? {
                    card: "bg-[#FEF08A]/90 border-yellow-300",
                    iconBg: "bg-white/80 text-amber-600",
                    title: "text-amber-950",
                    body: "text-amber-900/90",
                    Icon: Lightbulb,
                  }
                : {
                    card: "bg-[#DCFCE7] border-[#A7F3D0]",
                    iconBg: "bg-white/80 text-[#22C55E]",
                    title: "text-green-950",
                    body: "text-green-900/90",
                    Icon: CheckCircle2,
                  };

            const Icon = style.Icon;

            return (
              <button
                key={notif.id}
                type="button"
                onClick={() => handleMarkRead(notif.id)}
                className={`w-full text-left rounded-2xl p-4 border shadow-sm flex items-start gap-3.5 transition-all cursor-pointer ${
                  style.card
                } ${notif.is_read ? "opacity-85" : "ring-1 ring-black/5"}`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.iconBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className={`text-sm font-extrabold ${style.title}`}>
                      {notif.judul}
                    </h2>
                    <span className="text-[10px] font-semibold text-gray-600 shrink-0">
                      {formatTanggalSingkat(notif.tanggal)}
                    </span>
                  </div>
                  <p className={`text-xs leading-relaxed mt-1 ${style.body}`}>
                    {notif.pesan}
                  </p>
                  {!notif.is_read && (
                    <span className="inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/75 text-gray-800">
                      Baru · Ketuk untuk tandai terbaca
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
