"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { PageLoader } from "@/components/dashboard/PageLoader";
import { useAuth } from "@/lib/auth-context";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    // Redirect if role doesn't match route
    if (user.role === "CUSTOMER") {
      router.push("/");
    } else if (user.role === "VENDOR" && pathname.startsWith("/dashboard/admin")) {
      router.push("/dashboard/vendor");
    } else if (user.role === "ADMIN" && pathname.startsWith("/dashboard/vendor")) {
      router.push("/dashboard/admin");
    }
  }, [user, isLoading, router, pathname]);

  if (isLoading || !user || user.role === "CUSTOMER") {
    return <PageLoader />;
  }

  return (
    <div className="min-h-screen flex bg-[#f5f5f5]">
      <Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed} />
      <main className={`flex-1 min-h-screen transition-[margin] duration-200 ${collapsed ? "ml-16" : "ml-60"}`}>
        {children}
      </main>
    </div>
  );
}
