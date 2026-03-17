"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { Table, TableColumn } from "@/components/dashboard/Table";
import { StatusBadge, BadgeStatus } from "@/components/dashboard/StatusBadge";
import { ActionPopover } from "@/components/dashboard/ActionPopover";
import { useAuth } from "@/lib/auth-context";
import { authFetch, getAdminAllCases, type AdminCaseRow } from "@/lib/api";
import { TableSkeleton } from "@/components/dashboard/TableSkeleton";

const TABS = ["All", "DRAFT", "ACTIVE", "COMPLETED", "CANCELLED"] as const;
type Tab = (typeof TABS)[number];

export default function AdminCasesPage() {
  const { token } = useAuth();

  const [allCases, setAllCases] = useState<AdminCaseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("All");

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const cases = await getAdminAllCases(token);
      setAllCases(cases);
    } catch {
      // silently keep stale data
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void refresh(); }, [refresh]);

  const handleCancel = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/funeral-case/${id}/cancel`, token, { method: "PATCH" });
    void refresh();
  };

  const filtered = activeTab === "All"
    ? allCases
    : allCases.filter((c) => c.status === activeTab);

  const tabCounts: Record<Tab, number> = {
    All:       allCases.length,
    DRAFT:     allCases.filter((c) => c.status === "DRAFT").length,
    ACTIVE:    allCases.filter((c) => c.status === "ACTIVE").length,
    COMPLETED: allCases.filter((c) => c.status === "COMPLETED").length,
    CANCELLED: allCases.filter((c) => c.status === "CANCELLED").length,
  };

  const columns: TableColumn<AdminCaseRow>[] = [
    {
      key: "deceased",
      header: "Deceased",
      render: (c) => (
        <>
          <p className="font-medium text-[#2e2e2e] text-[12px] leading-tight">{c.deceasedName}</p>
          <p className="text-[#2e2e2e]/50 text-[11px] mt-0.5">{c.customerName}</p>
        </>
      ),
    },
    {
      key: "location",
      header: "Location",
      hideBelow: "md",
      render: (c) => <span className="text-[#2e2e2e]/70 text-[12px]">{c.location}</span>,
    },
    {
      key: "funeralDate",
      header: "Funeral Date",
      hideBelow: "sm",
      render: (c) => <span className="text-[#2e2e2e]/70 text-[12px]">{c.funeralDate}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (c) => <StatusBadge status={c.status as BadgeStatus} />,
    },
    {
      key: "items",
      header: "Items",
      hideBelow: "lg",
      render: (c) => (
        <span className="text-[#2e2e2e]/70 text-[12px]">{c.itemCount}</span>
      ),
    },
    {
      key: "action",
      header: "Action",
      render: (c) => {
        if (c.status === "ACTIVE" || c.status === "DRAFT") {
          return (
            <ActionPopover
              actions={[
                { label: "Cancel", variant: "outline" as const, onClick: () => void handleCancel(c.id) },
              ]}
            />
          );
        }
        return <span className="text-[#2e2e2e]/30 text-[11px]">—</span>;
      },
    },
  ];

  return (
    <DashboardPage title="Cases">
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
            {tab === "All" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
            <span className={[
              "text-[10px] font-bold rounded-full px-1.5 py-0.5 min-w-[18px] text-center",
              activeTab === tab ? "bg-white/20 text-white" : "bg-[#2e2e2e]/8 text-[#2e2e2e]/50",
            ].join(" ")}>
              {loading ? "—" : tabCounts[tab]}
            </span>
          </button>
        ))}
      </div>

      {/* Cases table */}
      <section aria-label="All cases">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">
            {activeTab === "All" ? "All Cases" : `${activeTab.charAt(0) + activeTab.slice(1).toLowerCase()} Cases`}
          </h2>
          <span className="text-[11px] font-semibold text-[#2e2e2e]/50 bg-[#2e2e2e]/8 rounded-full px-3 py-1">
            {loading ? "—" : filtered.length} {filtered.length === 1 ? "case" : "cases"}
          </span>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#e0e0e0] rounded-[10px] px-4 py-12 text-center text-[12px] text-[#2e2e2e]/40">
            No cases found.
          </div>
        ) : (
          <Table columns={columns} rows={filtered} getRowKey={(c) => c.id} />
        )}
      </section>
    </DashboardPage>
  );
}
