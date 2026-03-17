"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Table, TableColumn } from "@/components/dashboard/Table";
import { ActionPopover } from "@/components/dashboard/ActionPopover";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Icon } from "@iconify/react";
import { useAuth } from "@/lib/auth-context";

import { SkeletonCard } from "@/components/dashboard/SkeletonCard";
import { TableSkeleton } from "@/components/dashboard/TableSkeleton";
import {
  authFetch,
  getAdminMetrics,
  getAdminPendingVendors,
  getAdminPendingProducts,
  type AdminMetrics,
  type PendingVendorRow,
  type PendingProductRow,
} from "@/lib/api";

// ── Hardcoded activity (no endpoint yet) ─────────────────────────────────────

const recentActivity = [
  { type: "approved", text: "Vendor Gasabo Dignified Co. approved",    time: "2 min ago" },
  { type: "rejected", text: 'Product "Basic Transport" rejected',       time: "14 min ago" },
  { type: "approved", text: 'Product "Oak Heritage Casket" approved',  time: "1 hr ago" },
  { type: "pending",  text: "New vendor application: Rukara Memorial", time: "3 hr ago" },
  { type: "approved", text: "Case #FC-031 marked as Completed",        time: "5 hr ago" },
];

// ── Page ─────────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { token } = useAuth();

  const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
  const [pendingVendors, setPendingVendors] = useState<PendingVendorRow[]>([]);
  const [pendingProducts, setPendingProducts] = useState<PendingProductRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const [m, vendors, products] = await Promise.all([
        getAdminMetrics(token),
        getAdminPendingVendors(token),
        getAdminPendingProducts(token),
      ]);
      setMetrics(m);
      setPendingVendors(vendors);
      setPendingProducts(products);
    } catch {
      // silently fail — keep stale data
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void refresh(); }, [refresh]);

  const handleApproveVendor = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/user/vendor/approve/${id}`, token, { method: "PATCH" });
    void refresh();
  };

  const handleRejectVendor = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/user/vendor/reject/${id}`, token, { method: "PATCH", body: JSON.stringify({ reason: "Does not meet requirements" }) });
    void refresh();
  };

  const handleApproveProduct = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/product/admin/${id}/approve`, token, { method: "PATCH" });
    void refresh();
  };

  const handleRejectProduct = async (id: string) => {
    if (!token) return;
    await authFetch(`/api/product/admin/${id}/reject`, token, { method: "PATCH", body: JSON.stringify({ reason: "Does not meet requirements" }) });
    void refresh();
  };

  const stats = [
    { label: "Total Users",      value: loading ? "—" : String(metrics?.totalUsers ?? 0),    sub: "Registered accounts",  icon: "mdi:account-group-outline",  trend: "up"      as const },
    { label: "Pending Vendors",  value: loading ? "—" : String(metrics?.pendingVendors ?? 0), sub: "Awaiting review",      icon: "mdi:badge-account-outline",  trend: "neutral" as const },
    { label: "Pending Products", value: loading ? "—" : String(metrics?.pendingProducts ?? 0),sub: "In moderation",        icon: "mdi:gavel",                  trend: "neutral" as const },
    { label: "Active Cases",     value: loading ? "—" : String(metrics?.activeCases ?? 0),    sub: "In progress",          icon: "mdi:clipboard-text-outline", trend: "up"      as const },
  ];

  const vendorColumns: TableColumn<PendingVendorRow>[] = [
    {
      key: "business",
      header: "Business",
      render: (v) => (
        <>
          <p className="font-medium text-[#2e2e2e] text-[12px] leading-tight">{v.name}</p>
          <p className="text-[#2e2e2e]/50 text-[11px] mt-0.5">{v.contact}</p>
        </>
      ),
    },
    {
      key: "services",
      header: "Services",
      hideBelow: "md",
      render: (v) => <span className="text-[#2e2e2e]/70">{v.services}</span>,
    },
    {
      key: "submitted",
      header: "Submitted",
      hideBelow: "lg",
      render: (v) => <span className="text-[#2e2e2e]/50">{v.submitted}</span>,
    },
    {
      key: "action",
      header: "Action",
      render: (v) => (
        <ActionPopover
          actions={[
            { label: "Approve", variant: "primary", onClick: () => void handleApproveVendor(v.id) },
            { label: "Reject",  variant: "outline",  onClick: () => void handleRejectVendor(v.id) },
          ]}
        />
      ),
    },
  ];

  const productColumns: TableColumn<PendingProductRow>[] = [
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
      key: "submitted",
      header: "Submitted",
      hideBelow: "lg",
      render: (p) => <span className="text-[#2e2e2e]/50">{p.submitted}</span>,
    },
    {
      key: "action",
      header: "Action",
      render: (p) => (
        <ActionPopover
          actions={[
            { label: "Approve", variant: "primary", onClick: () => void handleApproveProduct(p.id) },
            { label: "Reject",  variant: "outline",  onClick: () => void handleRejectProduct(p.id) },
          ]}
        />
      ),
    },
  ];

  return (
    <DashboardPage title="Admin Dashboard" notificationCount={metrics?.pendingVendors ?? 0}>
      {/* Stats */}
      <section aria-label="Overview statistics">
        <p className="text-[10px] font-bold uppercase tracking-widest text-[#2e2e2e]/40 mb-4">Overview</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
            : stats.map((s) => <MetricCard key={s.label} {...s} />)
          }
        </div>
      </section>

      {/* Queues + Activity — layout depends on what has items */}
      {loading ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <section className="xl:col-span-2" aria-label="Loading vendor queue">
            <div className="h-6 w-40 rounded-md bg-[#2e2e2e]/8 animate-pulse mb-3" />
            <TableSkeleton rows={4} />
          </section>
          <section aria-label="Loading activity">
            <div className="h-6 w-32 rounded-md bg-[#2e2e2e]/8 animate-pulse mb-3" />
            <TableSkeleton rows={5} />
          </section>
        </div>
      ) : pendingVendors.length === 0 && pendingProducts.length === 0 ? (
        /* All clear: activity takes 2/3, green panel takes 1/3 */
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <section className="xl:col-span-2" aria-label="Recent activity">
            <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e] mb-3">Recent Activity</h2>
            <div className="bg-white border border-[#e0e0e0] rounded-[10px] divide-y divide-[#e0e0e0] overflow-hidden">
              {recentActivity.map((a, i) => (
                <div key={i} className="flex items-start gap-3 px-4 py-3.5 hover:bg-[#2e2e2e]/[0.02] transition-colors duration-200">
                  <div className={`flex-shrink-0 mt-0.5 w-6 h-6 rounded-full flex items-center justify-center ${
                    a.type === "approved" ? "bg-[#2e2e2e]/10" : a.type === "rejected" ? "bg-[#2e2e2e]/6" : "bg-[#f5f5f5]"
                  }`}>
                    <Icon
                      icon={a.type === "approved" ? "mdi:check-circle-outline" : a.type === "rejected" ? "mdi:close-circle-outline" : "mdi:clock-outline"}
                      width={14} height={14}
                      className={a.type === "approved" ? "text-[#2e2e2e]" : a.type === "rejected" ? "text-[#2e2e2e]/60" : "text-[#2e2e2e]/40"}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] text-[#2e2e2e] leading-snug">{a.text}</p>
                    <p className="text-[11px] text-[#2e2e2e]/40 mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section aria-label="All clear">
            <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e] mb-3">Approvals</h2>
            <EmptyState
              icon="mdi:check-circle-outline"
              title="All clear"
              description="No pending approvals"
            />
          </section>
        </div>
      ) : (
        <>
          {/* Two-column: vendor queue (if any) + activity */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {pendingVendors.length > 0 && (
              <section className="xl:col-span-2" aria-label="Vendor approval queue">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">Vendor Approvals</h2>
                  <span className="text-[11px] font-semibold text-[#2e2e2e]/50 bg-[#2e2e2e]/8 rounded-full px-3 py-1">
                    {loading ? "—" : pendingVendors.length} pending
                  </span>
                </div>
                <Table columns={vendorColumns} rows={pendingVendors} getRowKey={(v) => v.id} />
              </section>
            )}

            {/* Recent Activity */}
            <section className={pendingVendors.length > 0 ? "" : "xl:col-span-3"} aria-label="Recent activity">
              <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e] mb-3">Recent Activity</h2>
              <div className="bg-white border border-[#e0e0e0] rounded-[10px] divide-y divide-[#e0e0e0] overflow-hidden">
                {recentActivity.map((a, i) => (
                  <div key={i} className="flex items-start gap-3 px-4 py-3.5 hover:bg-[#2e2e2e]/[0.02] transition-colors duration-200">
                    <div className={`flex-shrink-0 mt-0.5 w-6 h-6 rounded-full flex items-center justify-center ${
                      a.type === "approved" ? "bg-[#2e2e2e]/10" : a.type === "rejected" ? "bg-[#2e2e2e]/6" : "bg-[#f5f5f5]"
                    }`}>
                      <Icon
                        icon={a.type === "approved" ? "mdi:check-circle-outline" : a.type === "rejected" ? "mdi:close-circle-outline" : "mdi:clock-outline"}
                        width={14} height={14}
                        className={a.type === "approved" ? "text-[#2e2e2e]" : a.type === "rejected" ? "text-[#2e2e2e]/60" : "text-[#2e2e2e]/40"}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[12px] text-[#2e2e2e] leading-snug">{a.text}</p>
                      <p className="text-[11px] text-[#2e2e2e]/40 mt-0.5">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Product Moderation Queue (only if there are pending products) */}
          {pendingProducts.length > 0 && (
            <section aria-label="Product moderation queue">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">Product Moderation</h2>
                <span className="text-[11px] font-semibold text-[#2e2e2e]/50 bg-[#2e2e2e]/8 rounded-full px-3 py-1">
                  {loading ? "—" : pendingProducts.length} pending
                </span>
              </div>
              <Table columns={productColumns} rows={pendingProducts} getRowKey={(p) => p.id} />
            </section>
          )}
        </>
      )}
    </DashboardPage>
  );
}
