"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";
import { api } from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { DEMO_USER_EMAIL } from "@/services/mockData";

export default function LoginPage() {
  const router = useRouter();
  const { setSessionUser } = useAuth();

  const [email, setEmail] = useState(DEMO_USER_EMAIL);
  const [password, setPassword] = useState("uangku123");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.login({ email, password });
      if (!res.success || !res.data?.user) {
        setError(res.error || "Gagal masuk. Periksa kembali email & password.");
        return;
      }
      const loggedUser = res.data.user;
      setSessionUser(loggedUser, rememberMe);

      if (!loggedUser.uang_saku_awal) {
        router.push("/onboarding/uang-saku");
      } else if (!loggedUser.budget_harian) {
        router.push("/onboarding/budget");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan jaringan."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoProvider = async (provider: "google" | "apple") => {
    setError("");
    setLoading(true);
    try {
      const res = await api.login({ provider });
      if (res.success && res.data?.user) {
        setSessionUser(res.data.user, rememberMe);
        router.push("/dashboard");
      } else {
        setError(res.error || "Login demo gagal.");
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen -mb-24 flex flex-col justify-between bg-white px-6 py-10 lg:mx-auto lg:mb-0 lg:max-w-lg lg:justify-center lg:px-10 lg:py-12">
      <div>
        <div className="mb-8 pt-2">
          <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] flex items-center justify-center mb-5 shadow-xs">
            <span className="text-2xl font-extrabold text-[#22C55E]">U</span>
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Selamat Datang 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1.5">
            Masuk untuk mulai mengelola uang saku dan budget harianmu.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-2xl bg-[#FECACA] text-[#EF4444] text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                className="w-full pl-10 pr-4 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-all"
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
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full pl-10 pr-11 py-3 text-sm bg-[#F8F9FA] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Lihat atau sembunyikan password"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-[#22C55E] focus:ring-green-400 accent-[#22C55E]"
              />
              <span className="text-xs font-medium text-gray-600">
                Ingat saya
              </span>
            </label>
            <span className="text-xs text-gray-400">Akun demo siap pakai</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-[#22C55E] hover:bg-[#16A34A] active:scale-[0.99] disabled:opacity-60 text-white font-bold text-sm shadow-md shadow-green-500/20 transition-all cursor-pointer"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-gray-100" />
          <span className="text-xs text-gray-400 font-medium">
            Atau masuk cepat (Demo)
          </span>
          <div className="h-px flex-1 bg-gray-100" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleDemoProvider("google")}
            className="py-3 px-4 rounded-xl border border-gray-200 bg-white hover:bg-[#F8F9FA] text-sm font-semibold text-gray-700 flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.2-1.5 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-2H12z"
              />
            </svg>
            <span>Google</span>
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleDemoProvider("apple")}
            className="py-3 px-4 rounded-xl border border-gray-200 bg-white hover:bg-[#F8F9FA] text-sm font-semibold text-gray-700 flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
          >
            <svg className="w-4 h-4 fill-gray-900" viewBox="0 0 24 24">
              <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
            </svg>
            <span>Apple</span>
          </button>
        </div>

        <div className="mt-5 p-3.5 rounded-2xl bg-[#DCFCE7]/60 border border-[#A7F3D0] flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-[#22C55E] shrink-0 mt-0.5" />
          <p className="text-[11px] text-green-900 leading-relaxed">
            <strong>Tips Demo:</strong> Gunakan email & password di atas untuk
            melihat data Mei 2025, atau daftar akun baru untuk mencoba alur
            onboarding lengkap.
          </p>
        </div>
      </div>

      <p className="text-center text-xs text-gray-500 pt-8">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-bold text-[#22C55E] hover:underline"
        >
          Daftar Sekarang
        </Link>
      </p>
    </main>
  );
}
