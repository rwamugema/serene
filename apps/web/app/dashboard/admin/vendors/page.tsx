"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { Table, TableColumn } from "@/components/dashboard/Table";
import { StatusBadge, BadgeStatus } from "@/components/dashboard/StatusBadge";
import { ActionPopover } from "@/components/dashboard/ActionPopover";
import { useAuth } from "@/lib/auth-context";
import { authFetch, getAdminAllVendors, type VendorRow } from "@/lib/api";
import { TableSkeleton } from "@/components/dashboard/TableSkeleton";

const TABS = ["All", "PENDING", "APPROVED", "REJECTED", "SUSPENDED"] as const;
type Tab = (typeof TABS)[number];

export default function AdminVendorsPage() {
  const { token } = useAuth();

  const [allVendors, setAllVendors] = useState<VendorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("All");

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const vendors = await getAdminAllVendors(token);
      setAllVendors(vendors);
    } catch {
      // silently keep stale data
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void refresh(); }, [refresh]);

  const handleApprove = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/user/vendor/approve/${id}`, token, { method: "PATCH" });
    void refresh();
  };

  const handleReject = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/user/vendor/reject/${id}`, token, {
      method: "PATCH",
      body: JSON.stringify({ reason: "Does not meet requirements" }),
    });
    void refresh();
  };

  const handleSuspend = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/user/vendor/suspend/${id}`, token, { method: "PATCH" });
    void refresh();
  };

  const handleReactivate = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/user/vendor/reactivate/${id}`, token, { method: "PATCH" });
    void refresh();
  };

  const filtered = activeTab === "All"
    ? allVendors
    : allVendors.filter((v) => v.status === activeTab);

  const tabCounts: Record<Tab, number> = {
    All:       allVendors.length,
    PENDING:   allVendors.filter((v) => v.status === "PENDING").length,
    APPROVED:  allVendors.filter((v) => v.status === "APPROVED").length,
    REJECTED:  allVendors.filter((v) => v.status === "REJECTED").length,
    SUSPENDED: allVendors.filter((v) => v.status === "SUSPENDED").length,
  };

  const columns: TableColumn<VendorRow>[] = [
    {
      key: "business",
      header: "Business",
      render: (v) => (
        <>
          <p className="font-medium text-[#2e2e2e] text-[12px] leading-tight">{v.businessName}</p>
          <p className="text-[#2e2e2e]/50 text-[11px] mt-0.5">{v.email}</p>
        </>
      ),
    },
    {
      key: "services",
      header: "Services",
      hideBelow: "md",
      render: (v) => <span className="text-[#2e2e2e]/70 text-[12px]">{v.serviceCategories}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (v) => <StatusBadge status={v.status as BadgeStatus} />,
    },
    {
      key: "joined",
      header: "Joined",
      hideBelow: "lg",
      render: (v) => <span className="text-[#2e2e2e]/50 text-[12px]">{v.createdAt}</span>,
    },
    {
      key: "action",
      header: "Action",
      render: (v) => {
        const actions = [];
        if (v.status === "PENDING") {
          actions.push({ label: "Approve",    variant: "primary" as const, onClick: () => void handleApprove(v.id) });
          actions.push({ label: "Reject",     variant: "outline" as const, onClick: () => void handleReject(v.id) });
        }
        if (v.status === "APPROVED") {
          actions.push({ label: "Suspend",    variant: "outline" as const, onClick: () => void handleSuspend(v.id) });
        }
        if (v.status === "REJECTED" || v.status === "SUSPENDED") {
          actions.push({ label: "Reactivate", variant: "primary" as const, onClick: () => void handleReactivate(v.id) });
        }
        if (actions.length === 0) return <span className="text-[#2e2e2e]/30 text-[11px]">—</span>;
        return <ActionPopover actions={actions} />;
      },
    },
  ];

  return (
    <DashboardPage title="Vendors">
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

      {/* Vendors table */}
      <section aria-label="All vendors">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">
            {activeTab === "All" ? "All Vendors" : `${activeTab.charAt(0) + activeTab.slice(1).toLowerCase()} Vendors`}
          </h2>
          <span className="text-[11px] font-semibold text-[#2e2e2e]/50 bg-[#2e2e2e]/8 rounded-full px-3 py-1">
            {loading ? "—" : filtered.length} {filtered.length === 1 ? "vendor" : "vendors"}
          </span>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#e0e0e0] rounded-[10px] px-4 py-12 text-center text-[12px] text-[#2e2e2e]/40">
            No vendors found.
          </div>
        ) : (
          <Table columns={columns} rows={filtered} getRowKey={(v) => v.id} />
        )}
      </section>
    </DashboardPage>
  );
}
