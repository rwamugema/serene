"use client";

import { useEffect, useState, useCallback } from "react";
import { Icon } from "@iconify/react";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { StatusBadge, BadgeStatus } from "@/components/dashboard/StatusBadge";
import { Table, TableColumn } from "@/components/dashboard/Table";
import { Button } from "@/components/dashboard/Button";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { SkeletonCard } from "@/components/dashboard/SkeletonCard";
import { TableSkeleton } from "@/components/dashboard/TableSkeleton";
import { useAuth } from "@/lib/auth-context";
import {
  authFetch,
  getVendorMetrics,
  getVendorProducts,
  getVendorCaseItems,
  type VendorMetrics,
  type VendorProductRow,
  type CaseItemRow,
} from "@/lib/api";
import { CreateProductModal } from "@/components/dashboard/CreateProductModal";

export default function VendorDashboard() {
  const { user, token } = useAuth();

  const [metrics, setMetrics] = useState<VendorMetrics | null>(null);
  const [myProducts, setMyProducts] = useState<VendorProductRow[]>([]);
  const [caseItems, setCaseItems] = useState<CaseItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const [m, products, items] = await Promise.all([
        getVendorMetrics(token),
        getVendorProducts(token),
        getVendorCaseItems(token),
      ]);
      setMetrics(m);
      setMyProducts(products);
      setCaseItems(items);
    } catch {
      // silently fail — keep stale data
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void refresh(); }, [refresh]);

  const handleCaseItemAction = async (itemId: string, action: "accept" | "status", status?: string) => {
    if (!token) return;
    setActionLoading(itemId);
    try {
      if (action === "accept") {
        await authFetch(`/api/vendor/cases/${itemId}/accept`, token, { method: "PATCH" });
      } else {
        await authFetch(`/api/vendor/cases/${itemId}/status`, token, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        });
      }
      void refresh();
    } finally {
      setActionLoading(null);
    }
  };

  const stats = [
    { label: "My Products",     value: loading ? "—" : String(metrics?.totalProducts ?? 0),  sub: `${metrics?.pendingProducts ?? 0} pending review`,  icon: "mdi:cube-outline",            trend: "neutral" as const },
    { label: "Active Cases",    value: loading ? "—" : String(metrics?.activeCases ?? 0),     sub: "Items assigned",                                   icon: "mdi:clipboard-text-outline",  trend: "up"      as const },
    { label: "Items Delivered", value: loading ? "—" : String(metrics?.deliveredItems ?? 0),  sub: "All time",                                         icon: "mdi:truck-check-outline",     trend: "up"      as const },
    { label: "Pending Items",   value: loading ? "—" : String(metrics?.pendingItems ?? 0),    sub: "Awaiting fulfilment",                              icon: "mdi:progress-clock",          trend: "neutral" as const },
  ];

  const productColumns: TableColumn<VendorProductRow>[] = [
    {
      key: "product",
      header: "Product",
      render: (p) => (
        <>
          <p className="font-medium text-[#2e2e2e] text-[12px] leading-tight">{p.name}</p>
          <p className="text-[10px] text-[#2e2e2e]/40 mt-0.5">Updated {p.lastUpdated}</p>
        </>
      ),
    },
    {
      key: "category",
      header: "Category",
      hideBelow: "md",
      render: (p) => <span className="text-[#2e2e2e]/70">{p.category}</span>,
    },
    {
      key: "price",
      header: "Price",
      render: (p) => <span className="font-medium text-[#2e2e2e]">{p.price}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (p) => <StatusBadge status={p.status as BadgeStatus} />,
    },
    {
      key: "actions",
      header: "Actions",
      render: (p) => (
        <div className="flex items-center gap-2">
          <button className="text-[#2e2e2e]/40 hover:text-[#2e2e2e] transition-colors duration-200" aria-label={`Edit ${p.name}`}>
            <Icon icon="mdi:pencil-outline" width={15} height={15} aria-hidden="true" />
          </button>
          {p.status === "REJECTED" && (
            <button className="text-[#2e2e2e]/40 hover:text-[#2e2e2e] transition-colors duration-200" aria-label={`Delete ${p.name}`}>
              <Icon icon="mdi:trash-can-outline" width={15} height={15} aria-hidden="true" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const caseColumns: TableColumn<CaseItemRow>[] = [
    {
      key: "case",
      header: "Case",
      render: (item) => (
        <>
          <p className="font-medium text-[#2e2e2e] text-[12px] leading-tight">{item.caseName}</p>
          <p className="text-[10px] text-[#2e2e2e]/40 mt-0.5">{item.customer}</p>
        </>
      ),
    },
    {
      key: "product",
      header: "Product",
      render: (item) => <span className="text-[#2e2e2e]/80">{item.product}</span>,
    },
    {
      key: "qty",
      header: "Qty",
      hideBelow: "sm",
      render: (item) => <span className="text-[#2e2e2e]/60">{item.quantity}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (item) => <StatusBadge status={item.status as BadgeStatus} />,
    },
    {
      key: "due",
      header: "Due",
      hideBelow: "md",
      render: (item) => <span className="text-[#2e2e2e]/50">{item.dueDate}</span>,
    },
    {
      key: "action",
      header: "Action",
      render: (item) => {
        if (item.status === "PENDING") {
          return (
            <Button size="sm" isLoading={actionLoading === item.id} onClick={() => void handleCaseItemAction(item.id, "accept")} aria-label={`Accept ${item.product}`}>
              Accept
            </Button>
          );
        }
        if (item.status === "ACCEPTED") {
          return (
            <Button size="sm" isLoading={actionLoading === item.id} onClick={() => void handleCaseItemAction(item.id, "status", "IN_PROGRESS")} aria-label={`Start ${item.product}`}>
              Start
            </Button>
          );
        }
        if (item.status === "IN_PROGRESS") {
          return (
            <Button size="sm" isLoading={actionLoading === item.id} onClick={() => void handleCaseItemAction(item.id, "status", "READY")} aria-label={`Mark ${item.product} ready`}>
              Mark Ready
            </Button>
          );
        }
        if (item.status === "READY") {
          return (
            <Button size="sm" isLoading={actionLoading === item.id} onClick={() => void handleCaseItemAction(item.id, "status", "DELIVERED")} aria-label={`Mark ${item.product} delivered`}>
              Mark Delivered
            </Button>
          );
        }
        return (
          <span className="text-[11px] text-[#2e2e2e]/40 flex items-center gap-1">
            <Icon icon="mdi:check-circle-outline" width={14} height={14} aria-hidden="true" />
            Done
          </span>
        );
      },
    },
  ];

  return (
    <DashboardPage title="Vendor Dashboard" maxWidth="6xl">
      {/* Stats */}
      <section aria-label="Vendor overview statistics">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#2e2e2e]/40 mb-4">Overview</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : stats.map((s) => <MetricCard key={s.label} {...s} />)
          }
        </div>
      </section>

      {/* My Products */}
      <section aria-label="My products">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">My Products</h2>
          <Button onClick={() => setShowCreateModal(true)} className="py-[8px] px-4 text-[11px] flex items-center gap-1.5">
            <Icon icon="mdi:plus" width={14} height={14} aria-hidden="true" />
            Add Product
          </Button>
        </div>
        {loading ? (
          <TableSkeleton rows={4} />
        ) : myProducts.length === 0 ? (
          <EmptyState
            icon="mdi:cube-outline"
            title="No products yet"
            description="Add your first product to start selling on the platform."
            action={
              <Button onClick={() => setShowCreateModal(true)} className="py-[8px] px-4 text-[11px] flex items-center gap-1.5">
                <Icon icon="mdi:plus" width={14} height={14} aria-hidden="true" />
                Add Product
              </Button>
            }
          />
        ) : (
          <Table columns={productColumns} rows={myProducts} getRowKey={(p) => p.id} />
        )}
      </section>

      {/* Active Case Items */}
      <section aria-label="Active case items">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">Case Items to Fulfil</h2>
          <span className="text-[11px] font-semibold text-[#2e2e2e]/50 bg-[#2e2e2e]/8 rounded-full px-3 py-1">
            {loading ? "—" : caseItems.filter((c) => c.status !== "DELIVERED").length} open
          </span>
        </div>
        {loading ? (
          <TableSkeleton rows={4} />
        ) : caseItems.length === 0 ? (
          <EmptyState
            icon="mdi:clipboard-check-outline"
            title="No items to fulfil"
            description="You're all caught up. New case items assigned to you will appear here."
          />
        ) : (
          <Table columns={caseColumns} rows={caseItems} getRowKey={(item) => item.id} />
        )}
      </section>

      {/* Callout */}
      <div className="bg-white border-l-[3px] border-[#2e2e2e] rounded-[0_8px_8px_0] px-5 py-4">
        <p className="font-serif text-[14px] font-bold text-[#2e2e2e] mb-1">
          Welcome, {user?.name ?? "Vendor"}
        </p>
        <p className="text-[13px] text-[#2e2e2e]/60 leading-relaxed">
          Keep your product listings updated and fulfil case items promptly to maintain your standing on the platform.
        </p>
      </div>

      {token && (
        <CreateProductModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => void refresh()}
          token={token}
        />
      )}
    </DashboardPage>
  );
}
