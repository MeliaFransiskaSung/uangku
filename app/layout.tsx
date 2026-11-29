import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "UangKu — Manajemen Uang Saku & Pencari Makan Murah",
  description:
    "Kelola uang sakumu dengan mudah, pantau budget harian, catat tabungan, dan temukan warung makan murah terdekat.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#22C55E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} h-full`}>
      <body className="min-h-full bg-[#F8F9FA] text-gray-900">
        <AuthProvider>
          <div className="max-w-[430px] mx-auto min-h-screen bg-white shadow-xl relative pb-24">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
