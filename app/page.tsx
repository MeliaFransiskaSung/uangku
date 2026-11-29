"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/login");
    }, 2600);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="relative min-h-screen -mb-24 flex flex-col justify-between overflow-hidden bg-[#DCFCE7] px-7 py-12 lg:mx-auto lg:mb-0 lg:max-w-2xl lg:px-12 lg:py-16">
      {/* Dekorasi lingkaran lembut */}
      <div className="absolute -top-14 -right-14 w-48 h-48 rounded-full bg-[#A7F3D0]/60 blur-xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-[#86EFAC]/50 blur-xl pointer-events-none" />

      <div className="relative z-10 pt-4">
        <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-xs px-3.5 py-1.5 rounded-full shadow-xs mb-6">
          <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
          <span className="text-xs font-bold tracking-wide text-green-800">
            UangKu · Manajemen Uang Saku
          </span>
        </div>

        <h1 className="text-[30px] leading-[1.2] font-extrabold text-gray-900">
          Kelola Uang Sakumu Dengan Mudah
        </h1>
        <p className="text-sm text-green-900/75 mt-3 leading-relaxed">
          Pantau budget harian, catat tabungan impian, dan temukan makan murah
          ramah kantong di sekitarmu.
        </p>
      </div>

      {/* Ilustrasi Vektor Celengan & Kalkulator */}
      <div className="relative z-10 flex items-center justify-center my-6">
        <svg
          viewBox="0 0 280 230"
          className="w-64 h-52 drop-shadow-sm"
          aria-label="Ilustrasi celengan dan kalkulator UangKu"
        >
          {/* Alas lembut */}
          <ellipse cx="140" cy="202" rx="108" ry="14" fill="#A7F3D0" />

          {/* Kalkulator di belakang kanan */}
          <rect
            x="162"
            y="40"
            width="82"
            height="112"
            rx="14"
            fill="#FFFFFF"
            stroke="#22C55E"
            strokeWidth="3"
          />
          <rect x="174" y="54" width="58" height="26" rx="6" fill="#DCFCE7" />
          <text
            x="225"
            y="72"
            textAnchor="end"
            fontSize="11"
            fontWeight="800"
            fill="#15803D"
          >
            Rp50K
          </text>
          {/* Tombol kalkulator */}
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <rect
                key={`${row}-${col}`}
                x={175 + col * 20}
                y={90 + row * 18}
                width="14"
                height="12"
                rx="3"
                fill={row === 2 && col === 2 ? "#22C55E" : "#E5E7EB"}
              />
            ))
          )}

          {/* Koin melayang */}
          <circle
            cx="74"
            cy="52"
            r="16"
            fill="#FEF08A"
            stroke="#EAB308"
            strokeWidth="2.5"
          />
          <text
            x="74"
            y="57"
            textAnchor="middle"
            fontSize="12"
            fontWeight="800"
            fill="#854D0E"
          >
            Rp
          </text>
          <circle
            cx="128"
            cy="34"
            r="12"
            fill="#FEF08A"
            stroke="#EAB308"
            strokeWidth="2"
          />
          <text
            x="128"
            y="38"
            textAnchor="middle"
            fontSize="9"
            fontWeight="800"
            fill="#854D0E"
          >
            +
          </text>

          {/* Celengan Babi Hijau Pastel */}
          {/* Kaki */}
          <rect x="78" y="168" width="16" height="24" rx="7" fill="#4ADE80" />
          <rect x="134" y="168" width="16" height="24" rx="7" fill="#4ADE80" />
          {/* Ekor keriting */}
          <path
            d="M52 128 C38 122, 36 108, 48 106 C56 105, 54 118, 44 116"
            fill="none"
            stroke="#22C55E"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Badan celengan */}
          <ellipse cx="114" cy="134" rx="62" ry="46" fill="#86EFAC" />
          <ellipse cx="114" cy="134" rx="62" ry="46" fill="none" stroke="#22C55E" strokeWidth="3" />
          {/* Telinga */}
          <path
            d="M142 94 L156 76 L164 100 Z"
            fill="#4ADE80"
            stroke="#22C55E"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Lubang koin */}
          <rect x="96" y="96" width="34" height="6" rx="3" fill="#15803D" />
          {/* Moncong */}
          <ellipse
            cx="172"
            cy="138"
            rx="14"
            ry="17"
            fill="#4ADE80"
            stroke="#22C55E"
            strokeWidth="2.5"
          />
          <circle cx="170" cy="134" r="2.2" fill="#14532D" />
          <circle cx="177" cy="136" r="2.2" fill="#14532D" />
          {/* Mata */}
          <circle cx="152" cy="120" r="4" fill="#111827" />
          <circle cx="153.5" cy="118.5" r="1.3" fill="#FFFFFF" />
          {/* Pipi merona */}
          <ellipse cx="144" cy="132" rx="6" ry="3.5" fill="#FCA5A5" opacity="0.85" />
        </svg>
      </div>

      <div className="relative z-10 space-y-3">
        <Link
          href="/login"
          className="w-full py-4 px-5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-green-500/25 flex items-center justify-center gap-2 transition-all"
        >
          <span>Mulai Sekarang</span>
          <ArrowRight className="w-5 h-5" />
        </Link>
        <div className="flex items-center justify-center gap-1.5 text-xs text-green-900/70 font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Mengalihkan otomatis ke halaman masuk...</span>
        </div>
      </div>
    </main>
  );
}
