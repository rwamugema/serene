"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { Table, TableColumn } from "@/components/dashboard/Table";
import { StatusBadge, BadgeStatus } from "@/components/dashboard/StatusBadge";
import { ActionPopover } from "@/components/dashboard/ActionPopover";
import { useAuth } from "@/lib/auth-context";
import { authFetch, getAdminAllProducts, type AdminProductRow } from "@/lib/api";
import { TableSkeleton } from "@/components/dashboard/TableSkeleton";

const TABS = ["All", "PENDING", "APPROVED", "REJECTED", "DEACTIVATED"] as const;
type Tab = (typeof TABS)[number];

export default function AdminProductsPage() {
  const { token } = useAuth();

  const [allProducts, setAllProducts] = useState<AdminProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("All");

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const products = await getAdminAllProducts(token);
      setAllProducts(products);
    } catch {
      // silently keep stale data
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void refresh(); }, [refresh]);

  const handleApprove = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/product/admin/${id}/approve`, token, { method: "PATCH" });
    void refresh();
  };

  const handleReject = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/product/admin/${id}/reject`, token, {
      method: "PATCH",
      body: JSON.stringify({ reason: "Does not meet requirements" }),
    });
    void refresh();
  };

  const handleDeactivate = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/product/admin/${id}/deactivate`, token, { method: "PATCH" });
    void refresh();
  };

  const filtered = activeTab === "All"
    ? allProducts
    : allProducts.filter((p) => p.status === activeTab);

  const tabCounts: Record<Tab, number> = {
    All:         allProducts.length,
    PENDING:     allProducts.filter((p) => p.status === "PENDING").length,
    APPROVED:    allProducts.filter((p) => p.status === "APPROVED").length,
    REJECTED:    allProducts.filter((p) => p.status === "REJECTED").length,
    DEACTIVATED: allProducts.filter((p) => p.status === "DEACTIVATED").length,
  };

  const columns: TableColumn<AdminProductRow>[] = [
    {
      key: "product",
      header: "Product",
      render: (p) => <p className="font-medium text-[#2e2e2e] text-[12px]">{p.name}</p>,
    },
    {
      key: "vendor",
      header: "Vendor",
      hideBelow: "sm",
      render: (p) => <span className="text-[#2e2e2e]/70">{p.vendor}</span>,
    },
    {
      key: "category",
      header: "Category",
      hideBelow: "md",
      render: (p) => (
        <span className="inline-block text-[10px] font-semibold uppercase tracking-widest bg-[#2e2e2e]/8 text-[#2e2e2e]/70 rounded-full px-2.5 py-1">
          {p.category}
        </span>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (p) => <span className="text-[#2e2e2e] font-medium">{p.price}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (p) => (
        <div className="flex flex-col gap-1">
          <StatusBadge status={p.status as BadgeStatus} />
          {p.status === "REJECTED" && p.rejectionReason && (
            <span className="text-[10px] text-[#2e2e2e]/40 leading-snug max-w-[160px] truncate" title={p.rejectionReason}>
              {p.rejectionReason}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "submitted",
      header: "Submitted",
      hideBelow: "lg",
      render: (p) => <span className="text-[#2e2e2e]/50">{p.createdAt}</span>,
    },
    {
      key: "action",
      header: "Action",
      render: (p) => {
        const actions = [];
        if (p.status === "PENDING") {
          actions.push({ label: "Approve", variant: "primary" as const, onClick: () => void handleApprove(p.id) });
          actions.push({ label: "Reject",  variant: "outline" as const, onClick: () => void handleReject(p.id) });
        }
        if (p.status === "APPROVED") {
          actions.push({ label: "Deactivate", variant: "outline" as const, onClick: () => void handleDeactivate(p.id) });
        }
        if (actions.length === 0) return <span className="text-[#2e2e2e]/30 text-[11px]">—</span>;
        return <ActionPopover actions={actions} />;
      },
    },
  ];

  return (
    <DashboardPage title="Products">
      {/* Status filter tabs */}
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

      {/* Products table */}
      <section aria-label="All products">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">
            {activeTab === "All" ? "All Products" : `${activeTab.charAt(0) + activeTab.slice(1).toLowerCase()} Products`}
          </h2>
          <span className="text-[11px] font-semibold text-[#2e2e2e]/50 bg-[#2e2e2e]/8 rounded-full px-3 py-1">
            {loading ? "—" : filtered.length} {filtered.length === 1 ? "product" : "products"}
          </span>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#e0e0e0] rounded-[10px] px-4 py-12 text-center text-[12px] text-[#2e2e2e]/40">
            No products found.
          </div>
        ) : (
          <Table columns={columns} rows={filtered} getRowKey={(p) => p.id} />
        )}
      </section>
    </DashboardPage>
  );
}
