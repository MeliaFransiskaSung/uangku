"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Home,
  Plus,
  User as UserIcon,
} from "lucide-react";

const LEFT_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: Home },
  { href: "/transaksi", label: "Transaksi", icon: ArrowLeftRight },
];

const RIGHT_ITEMS = [
  { href: "/laporan", label: "Laporan", icon: BarChart3 },
  { href: "/akun", label: "Akun", icon: UserIcon },
];

export default function BottomNav() {
  const pathname = usePathname();

  const renderLink = (item: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const isActive =
      pathname === item.href ||
      (item.href !== "/dashboard" && pathname?.startsWith(item.href));
    const Icon = item.icon;

    return (
      <Link
        key={item.href}
        href={item.href}
        className={`flex flex-col items-center justify-center gap-1 py-1.5 px-2 rounded-xl transition-colors ${
          isActive
            ? "text-[#22C55E] font-semibold"
            : "text-gray-400 hover:text-gray-600"
        }`}
      >
        <Icon className="w-5 h-5" />
        <span className="text-[11px] leading-none">{item.label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navigasi Utama"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white/95 backdrop-blur-md border-t border-gray-100 z-40 px-4 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.04)]"
    >
      <div className="grid grid-cols-5 items-center">
        {LEFT_ITEMS.map(renderLink)}

        <div className="flex justify-center -mt-6">
          <Link
            href="/transaksi/tambah"
            aria-label="Tambah Transaksi"
            className="w-14 h-14 rounded-full bg-[#22C55E] hover:bg-[#16A34A] active:scale-95 text-white shadow-lg shadow-green-500/35 flex items-center justify-center border-4 border-white transition-all"
          >
            <Plus className="w-7 h-7 stroke-[2.6]" />
          </Link>
        </div>

        {RIGHT_ITEMS.map(renderLink)}
      </div>
    </nav>
  );
}
