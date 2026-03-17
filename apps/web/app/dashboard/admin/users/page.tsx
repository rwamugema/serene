"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { Table, TableColumn } from "@/components/dashboard/Table";
import { StatusBadge, BadgeStatus } from "@/components/dashboard/StatusBadge";
import { useAuth } from "@/lib/auth-context";
import { getAdminAllUsers, type AdminUserRow } from "@/lib/api";
import { TableSkeleton } from "@/components/dashboard/TableSkeleton";

const TABS = ["All", "CUSTOMER", "VENDOR", "ADMIN"] as const;
type Tab = (typeof TABS)[number];

const ROLE_LABEL: Record<string, string> = {
  CUSTOMER: "Customer",
  VENDOR:   "Vendor",
  ADMIN:    "Admin",
};

export default function AdminUsersPage() {
  const { token } = useAuth();

  const [allUsers, setAllUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("All");

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const users = await getAdminAllUsers(token);
      setAllUsers(users);
    } catch {
      // silently keep stale data
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void refresh(); }, [refresh]);

  const filtered = activeTab === "All"
    ? allUsers
    : allUsers.filter((u) => u.role === activeTab);

  const tabCounts: Record<Tab, number> = {
    All:      allUsers.length,
    CUSTOMER: allUsers.filter((u) => u.role === "CUSTOMER").length,
    VENDOR:   allUsers.filter((u) => u.role === "VENDOR").length,
    ADMIN:    allUsers.filter((u) => u.role === "ADMIN").length,
  };

  const columns: TableColumn<AdminUserRow>[] = [
    {
      key: "user",
      header: "User",
      render: (u) => (
        <>
          <p className="font-medium text-[#2e2e2e] text-[12px] leading-tight">{u.name}</p>
          <p className="text-[#2e2e2e]/50 text-[11px] mt-0.5">{u.email}</p>
        </>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      hideBelow: "md",
      render: (u) => <span className="text-[#2e2e2e]/70 text-[12px]">{u.phone}</span>,
    },
    {
      key: "role",
      header: "Role",
      render: (u) => (
        <span className="inline-block text-[10px] font-semibold uppercase tracking-widest bg-[#2e2e2e]/8 text-[#2e2e2e]/70 rounded-full px-2.5 py-1">
          {ROLE_LABEL[u.role] ?? u.role}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (u) => <StatusBadge status={u.status as BadgeStatus} />,
    },
    {
      key: "joined",
      header: "Joined",
      hideBelow: "lg",
      render: (u) => <span className="text-[#2e2e2e]/50 text-[12px]">{u.createdAt}</span>,
    },
  ];

  return (
    <DashboardPage title="Users">
      {/* Filter tabs */}
      <div className="flex items-center gap-1 flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={[
              "inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest rounded-full px-3 py-1.5 transition-colors duration-200",
              activeTab === tab
                ? "bg-[#2e2e2e] text-[#f5f5f5]"
                : "bg-white border border-[#e0e0e0] text-[#2e2e2e]/60 hover:text-[#2e2e2e] hover:border-[#2e2e2e]/40",
            ].join(" ")}
          >
            {tab === "All" ? "All" : ROLE_LABEL[tab] ?? tab}
            <span className={[
              "text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center",
              activeTab === tab ? "bg-white/20 text-white" : "bg-[#2e2e2e]/8 text-[#2e2e2e]/50",
            ].join(" ")}>
              {loading ? "—" : tabCounts[tab]}
            </span>
          </button>
        ))}
      </div>

      {/* Users table */}
      <section aria-label="All users">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">
            {activeTab === "All" ? "All Users" : `${ROLE_LABEL[activeTab] ?? activeTab}s`}
          </h2>
          <span className="text-[11px] font-semibold text-[#2e2e2e]/50 bg-[#2e2e2e]/8 rounded-full px-3 py-1">
            {loading ? "—" : filtered.length} {filtered.length === 1 ? "user" : "users"}
          </span>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#e0e0e0] rounded-[10px] px-4 py-12 text-center text-[12px] text-[#2e2e2e]/40">
            No users found.
          </div>
        ) : (
          <Table columns={columns} rows={filtered} getRowKey={(u) => u.id} />
        )}
      </section>
    </DashboardPage>
  );
}
