"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { getTrackingCase, type TrackingCase, type TrackingItem } from "@/lib/api";

const STATUS_ORDER = [
  "DRAFT",
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
] as const;

const CASE_STATUS_LABELS: Record<string, string> = {
  DRAFT: "Draft",
  ACTIVE: "In Progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const FULFILMENT_LABELS: Record<string, string> = {
  PENDING: "Awaiting Vendor",
  ACCEPTED: "Accepted",
  REJECTED: "Rejected",
  IN_PROGRESS: "Preparing",
  READY: "Ready",
  DELIVERED: "Delivered",
};

const FULFILMENT_COLORS: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  REJECTED: "bg-red-100 text-red-700",
  IN_PROGRESS: "bg-purple-100 text-purple-700",
  READY: "bg-teal-100 text-teal-700",
  DELIVERED: "bg-green-100 text-green-700",
};

const CASE_STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  ACTIVE: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function TrackingClient({
  caseData: initial,
  token,
}: {
  caseData: TrackingCase;
  token: string;
}) {
  const [caseData, setCaseData] = useState(initial);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const updated = await getTrackingCase(token);
      setCaseData(updated);
      setLastRefresh(new Date());
    } catch {
      // silently ignore refresh errors
    } finally {
      setRefreshing(false);
    }
  }, [token]);

  const customerName = caseData.guestName ?? "—";

  const deliveredCount = caseData.items.filter(
    (i) => i.vendorStatus === "DELIVERED"
  ).length;
  const totalItems = caseData.items.length;
  const progressPct = totalItems > 0 ? Math.round((deliveredCount / totalItems) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-deep-gray/40 text-xs uppercase tracking-widest mb-1">
                Funeral Case
              </p>
              <h1 className="font-serif text-3xl text-deep-gray mb-1">
                {caseData.deceasedName}
              </h1>
              <p className="text-deep-gray/50 text-sm">
                Ordered by {customerName}
                {caseData.guestEmail && (
                  <span className="text-deep-gray/30"> · {caseData.guestEmail}</span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${CASE_STATUS_COLORS[caseData.status] ?? "bg-gray-100 text-gray-600"}`}>
                {CASE_STATUS_LABELS[caseData.status] ?? caseData.status}
              </span>
              <button
                onClick={refresh}
                disabled={refreshing}
                className="flex items-center gap-1.5 text-deep-gray/50 hover:text-deep-gray text-xs transition-colors disabled:opacity-40"
              >
                <svg
                  className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                {refreshing ? "Refreshing…" : "Refresh"}
              </button>
            </div>
          </div>
          {lastRefresh && (
            <p className="text-deep-gray/30 text-xs mt-2">
              Last updated: {lastRefresh.toLocaleTimeString()}
            </p>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {/* Progress bar */}
            <div className="card-dark p-5 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="text-deep-gray text-sm font-medium">
                  Fulfilment Progress
                </p>
                <p className="text-deep-gray/50 text-sm">
                  {deliveredCount} / {totalItems} delivered
                </p>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-deep-gray rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="text-deep-gray/30 text-xs mt-1 text-right">{progressPct}%</p>
            </div>

            {caseData.items.length === 0 ? (
              <div className="card-dark p-8 rounded-lg text-center">
                <p className="text-deep-gray/40 text-sm">No items in this case.</p>
              </div>
            ) : (
              caseData.items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))
            )}
          </div>

          {/* Sidebar: case details */}
          <div className="lg:col-span-1">
            <div className="card-dark p-6 rounded-lg sticky top-24">
              <h2 className="font-serif text-deep-gray text-lg mb-4">Case Details</h2>
              <dl className="space-y-3 text-sm">
                <Row label="Deceased" value={caseData.deceasedName} />
                <Row label="Date of Passing" value={formatDate(caseData.dateOfPassing)} />
                <Row
                  label="Funeral Date"
                  value={`${formatDate(caseData.funeralDate)}${caseData.funeralTime ? ` at ${caseData.funeralTime}` : ""}`}
                />
                <Row label="Location" value={caseData.location} />
                {caseData.notes && <Row label="Notes" value={caseData.notes} />}
              </dl>

              <div className="border-t border-gray-200 mt-5 pt-5">
                <p className="text-deep-gray/30 text-xs leading-relaxed">
                  Bookmark this page to track your case at any time. A link was also
                  sent to your email.
                </p>
              </div>

              <div className="mt-5">
                <Link href="/products" className="text-deep-gray/50 hover:text-deep-gray text-xs transition-colors">
                  ← Continue browsing
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

function ItemCard({ item }: { item: TrackingItem }) {
  const statusLabel = FULFILMENT_LABELS[item.vendorStatus] ?? item.vendorStatus;
  const statusColor = FULFILMENT_COLORS[item.vendorStatus] ?? "bg-gray-100 text-gray-600";

  return (
    <div className="card-dark p-5 rounded-lg">
      <div className="flex items-start gap-4">
        {/* Image */}
        {item.product.imageUrls[0] ? (
          <img
            src={item.product.imageUrls[0]}
            alt={item.product.name}
            className="w-16 h-16 rounded object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-16 h-16 rounded bg-gray-100 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl opacity-20">✦</span>
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-serif text-deep-gray text-sm font-medium line-clamp-1">
                {item.product.name}
              </p>
              <p className="text-deep-gray/40 text-xs">{item.product.service.name}</p>
              <p className="text-deep-gray/40 text-xs mt-0.5">by {item.vendor.businessName}</p>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${statusColor}`}>
              {statusLabel}
            </span>
          </div>

          {/* Variant / measurements */}
          <div className="mt-2 space-y-0.5">
            {item.selectedVariant && (
              <p className="text-deep-gray/60 text-xs">
                Variant: <span className="font-medium">{item.selectedVariant}</span>
              </p>
            )}
            {item.measurements && Object.keys(item.measurements).length > 0 && (
              <p className="text-deep-gray/50 text-xs">
                {Object.entries(item.measurements).map(([k, v]) => `${k}: ${v}`).join(" · ")}
              </p>
            )}
            {item.customRequest && (
              <p className="text-deep-gray/50 text-xs italic">"{item.customRequest}"</p>
            )}
          </div>

          {item.vendorStatus === "REJECTED" && item.rejectionReason && (
            <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-600">
              Rejected: {item.rejectionReason}
            </div>
          )}

          {/* Price */}
          {item.product.price && (
            <p className="text-deep-gray font-semibold text-sm mt-2">
              {Number(item.product.price).toLocaleString()} FRW
            </p>
          )}
        </div>
      </div>

      {/* Fulfilment timeline */}
      <FulfilmentTimeline status={item.vendorStatus} />
    </div>
  );
}

function FulfilmentTimeline({ status }: { status: string }) {
  const stages = ["PENDING", "ACCEPTED", "IN_PROGRESS", "READY", "DELIVERED"] as const;
  const currentIndex = stages.indexOf(status as typeof stages[number]);
  const isRejected = status === "REJECTED";

  if (isRejected) return null;

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      <div className="flex items-center justify-between">
        {stages.map((stage, i) => {
          const done = currentIndex >= i;
          const active = currentIndex === i;
          return (
            <div key={stage} className="flex flex-col items-center gap-1 flex-1">
              <div className="flex items-center w-full">
                <div className={`w-3 h-3 rounded-full flex-shrink-0 border-2 transition-colors ${
                  done
                    ? "bg-deep-gray border-deep-gray"
                    : "bg-white border-gray-200"
                } ${active ? "ring-2 ring-deep-gray/20 ring-offset-1" : ""}`} />
                {i < stages.length - 1 && (
                  <div className={`h-px flex-1 mx-1 transition-colors ${
                    currentIndex > i ? "bg-deep-gray" : "bg-gray-200"
                  }`} />
                )}
              </div>
              <span className="text-xs text-deep-gray/40 hidden sm:block text-center leading-tight">
                {FULFILMENT_LABELS[stage]?.split(" ")[0]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-deep-gray/40 text-xs uppercase tracking-wide mb-0.5">{label}</dt>
      <dd className="text-deep-gray text-sm">{value}</dd>
    </div>
  );
}
