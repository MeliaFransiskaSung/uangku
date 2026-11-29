"use client";

import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { DesktopSidebar } from "@/components/BottomNav";

export default function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { user, isLoading } = useAuth();
  const showSidebar =
    !isLoading &&
    Boolean(user) &&
    pathname !== "/" &&
    pathname !== "/login" &&
    pathname !== "/register" &&
    !pathname?.startsWith("/onboarding");

  return (
    <div
      className={`relative mx-auto min-h-screen w-full max-w-[430px] bg-white pb-24 shadow-xl lg:max-w-[1440px] lg:pb-0 ${
        showSidebar ? "lg:pl-64" : ""
      }`}
    >
      {children}
      {showSidebar && <DesktopSidebar />}
    </div>
  );
}
