"use client";

import { ReactNode } from "react";
import { Icon } from "@iconify/react";
import { useAuth } from "@/lib/auth-context";

interface DashboardPageProps {
  title: string;
  breadcrumb?: string;
  notificationCount?: number;
  children: ReactNode;
  maxWidth?: "6xl" | "7xl" | "full";
}

const maxWidthMap = {
  "6xl":  "max-w-6xl",
  "7xl":  "max-w-7xl",
  "full": "w-full",
};

export function DashboardPage({
  title,
  breadcrumb = "Amahoro Platform",
  notificationCount = 0,
  children,
  maxWidth = "7xl",
}: DashboardPageProps) {
  const { user } = useAuth();
  const userInitial = user?.name?.charAt(0).toUpperCase() ?? "?";

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-sm border-b border-[#e0e0e0] px-8 py-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#2e2e2e]/40 mb-0.5">{breadcrumb}</p>
          <h1 className="font-serif text-[22px] font-bold text-[#2e2e2e] leading-tight">{title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="relative text-[#2e2e2e]/50 hover:text-[#2e2e2e] transition-colors duration-200"
            aria-label="Notifications"
          >
            <Icon icon="mdi:bell-outline" width={20} height={20} aria-hidden="true" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#2e2e2e] rounded-full text-[#f5f5f5] text-[8px] font-bold flex items-center justify-center">
                {notificationCount}
              </span>
            )}
          </button>
          <div className="flex items-center gap-2 pl-3 border-l border-[#e0e0e0]">
            <div className="w-8 h-8 rounded-full bg-[#2e2e2e] flex items-center justify-center text-[#f5f5f5] text-xs font-bold">
              {userInitial}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-[#2e2e2e] leading-tight">{user?.name ?? "—"}</p>
              <p className="text-[10px] text-[#2e2e2e]/40">{user?.email ?? ""}</p>
            </div>
          </div>
        </div>
      </header>

      <div className={`px-8 py-8 space-y-8 ${maxWidthMap[maxWidth]}`}>
        {children}
      </div>
    </div>
  );
}
