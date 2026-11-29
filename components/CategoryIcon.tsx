"use client";

import {
  Briefcase,
  Car,
  Coffee,
  Gift,
  MoreHorizontal,
  ShoppingBag,
  Utensils,
  Wallet,
} from "lucide-react";

export interface CategoryMeta {
  label: string;
  bgClass: string;
  textClass: string;
  colorHex: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const EXPENSE_CATEGORIES: CategoryMeta[] = [
  {
    label: "Makanan",
    bgClass: "bg-orange-100",
    textClass: "text-orange-600",
    colorHex: "#FB923C",
    icon: Utensils,
  },
  {
    label: "Transportasi",
    bgClass: "bg-sky-100",
    textClass: "text-sky-600",
    colorHex: "#38BDF8",
    icon: Car,
  },
  {
    label: "Nongkrong",
    bgClass: "bg-purple-100",
    textClass: "text-purple-600",
    colorHex: "#A855F7",
    icon: Coffee,
  },
  {
    label: "Belanja",
    bgClass: "bg-pink-100",
    textClass: "text-pink-600",
    colorHex: "#F472B6",
    icon: ShoppingBag,
  },
  {
    label: "Lainnya",
    bgClass: "bg-gray-100",
    textClass: "text-gray-600",
    colorHex: "#9CA3AF",
    icon: MoreHorizontal,
  },
];

export const INCOME_CATEGORIES: CategoryMeta[] = [
  {
    label: "Uang Saku",
    bgClass: "bg-green-100",
    textClass: "text-green-600",
    colorHex: "#22C55E",
    icon: Wallet,
  },
  {
    label: "Hadiah",
    bgClass: "bg-amber-100",
    textClass: "text-amber-600",
    colorHex: "#F59E0B",
    icon: Gift,
  },
  {
    label: "Freelance",
    bgClass: "bg-indigo-100",
    textClass: "text-indigo-600",
    colorHex: "#6366F1",
    icon: Briefcase,
  },
  {
    label: "Lainnya",
    bgClass: "bg-emerald-100",
    textClass: "text-emerald-600",
    colorHex: "#10B981",
    icon: MoreHorizontal,
  },
];

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategoryMeta(kategori: string): CategoryMeta {
  return (
    ALL_CATEGORIES.find(
      (c) => c.label.toLowerCase() === kategori.toLowerCase()
    ) || {
      label: kategori || "Lainnya",
      bgClass: "bg-gray-100",
      textClass: "text-gray-600",
      colorHex: "#9CA3AF",
      icon: MoreHorizontal,
    }
  );
}

export function CategoryIconBadge({
  kategori,
  size = "md",
}: {
  kategori: string;
  size?: "sm" | "md" | "lg";
}) {
  const meta = getCategoryMeta(kategori);
  const Icon = meta.icon;
  const sizeClass =
    size === "sm"
      ? "w-9 h-9 rounded-xl"
      : size === "lg"
      ? "w-12 h-12 rounded-2xl"
      : "w-11 h-11 rounded-2xl";
  const iconClass =
    size === "sm" ? "w-4 h-4" : size === "lg" ? "w-6 h-6" : "w-5 h-5";

  return (
    <div
      className={`${sizeClass} ${meta.bgClass} ${meta.textClass} flex items-center justify-center shrink-0`}
    >
      <Icon className={iconClass} />
    </div>
  );
}
