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
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-gray-100 bg-white/95 px-4 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5 items-center">
        {LEFT_ITEMS.map(renderLink)}

        <div className="-mt-6 flex justify-center">
          <Link
            href="/transaksi/tambah"
            aria-label="Tambah Transaksi"
            className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-[#22C55E] text-white shadow-lg shadow-green-500/35 transition-all hover:bg-[#16A34A] active:scale-95"
          >
            <Plus className="h-7 w-7 stroke-[2.6]" />
          </Link>
        </div>

        {RIGHT_ITEMS.map(renderLink)}
      </div>
    </nav>
  );
}

export function DesktopSidebar() {
  const pathname = usePathname();
  const renderLink = (item: (typeof LEFT_ITEMS)[number] | (typeof RIGHT_ITEMS)[number]) => {
    const isActive =
      pathname === item.href ||
      (item.href !== "/dashboard" && pathname?.startsWith(item.href));
    const Icon = item.icon;

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
          isActive
            ? "bg-[#DCFCE7] font-bold text-green-800"
            : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
        }`}
      >
        <Icon className="h-5 w-5" />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <aside
      aria-label="Navigasi Utama"
      className="fixed inset-y-0 z-40 hidden w-64 flex-col border-r border-gray-100 bg-white px-5 py-7 lg:flex"
      style={{ left: "max(0px, calc((100vw - 1440px) / 2))" }}
    >
      <Link href="/dashboard" className="mb-10 flex items-center gap-3 px-2">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-xl font-extrabold text-[#22C55E]">
          U
        </span>
        <span className="text-lg font-extrabold text-gray-900">UangKu</span>
      </Link>

      <div className="flex flex-col gap-2">
        {[...LEFT_ITEMS, ...RIGHT_ITEMS].map(renderLink)}
      </div>

      <Link
        href="/transaksi/tambah"
        className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-[#22C55E] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#16A34A]"
      >
        <Plus className="h-5 w-5" />
        Tambah Transaksi
      </Link>
    </aside>
  );
}
