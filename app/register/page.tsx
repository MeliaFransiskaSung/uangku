"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Mail, MapPin, User as UserIcon } from "lucide-react";
import { api } from "@/services/api";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { setSessionUser } = useAuth();

  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [lokasi, setLokasi] = useState("Mahasiswa · Yogyakarta");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.register({ nama, email, password, lokasi });
      if (!res.success || !res.data?.user) {
        setError(res.error || "Pendaftaran gagal.");
        return;
      }
      setSessionUser(res.data.user, true);
      router.push("/onboarding/uang-saku");
    } catch {
      setError("Terjadi kesalahan saat mendaftar.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen -mb-24 flex flex-col justify-between bg-white px-6 py-8 lg:mx-auto lg:mb-0 lg:max-w-lg lg:justify-center lg:px-10 lg:py-12">
      <div>
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </Link>

        <h1 className="text-2xl font-extrabold text-gray-900">
          Buat Akun UangKu ✨
        </h1>
        <p className="text-sm text-gray-500 mt-1.5 mb-6">
          Mulai catat pemasukan, pengeluaran, dan tabunganmu dengan rapi.
        </p>

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-[#FECACA] text-[#EF4444] text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Nama Lengkap
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Melia Fransiska Sung"
                className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Status & Kota
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                placeholder="Mahasiswa · Yogyakarta"
                className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold text-sm shadow-md shadow-green-500/20 transition-all cursor-pointer mt-2"
          >
            {loading ? "Mendaftarkan..." : "Daftar & Lanjutkan"}
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-gray-500 pt-8">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-bold text-[#22C55E] hover:underline">
          Masuk di sini
        </Link>
      </p>
    </main>
  );
}
