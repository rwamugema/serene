"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardPage } from "@/components/dashboard/DashboardPage";
import { Table, TableColumn } from "@/components/dashboard/Table";
import { ActionPopover } from "@/components/dashboard/ActionPopover";
import { useAuth } from "@/lib/auth-context";
import {
  getAdminAllServices,
  createService,
  activateService,
  deactivateService,
  type ServiceRow,
} from "@/lib/api";
import { TableSkeleton } from "@/components/dashboard/TableSkeleton";

export default function AdminServicesPage() {
  const { token } = useAuth();

  const [services, setServices] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const data = await getAdminAllServices(token);
      setServices(data);
    } catch {
      // silently keep stale data
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { void refresh(); }, [refresh]);

  const handleActivate = async (id: string) => {
    if (!token) return;
    await activateService(token, id);
    void refresh();
  };

  const handleDeactivate = async (id: string) => {
    if (!token) return;
    await deactivateService(token, id);
    void refresh();
  };

  const handleCreate = async () => {
    if (!token || !formName.trim()) return;
    setSubmitting(true);
    try {
      await createService(token, formName.trim(), formDesc.trim());
      setFormName("");
      setFormDesc("");
      setShowForm(false);
      void refresh();
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  };

  const columns: TableColumn<ServiceRow>[] = [
    {
      key: "name",
      header: "Service Name",
      render: (s) => <p className="font-medium text-[#2e2e2e] text-[12px]">{s.name}</p>,
    },
    {
      key: "description",
      header: "Description",
      hideBelow: "md",
      render: (s) => <span className="text-[#2e2e2e]/70 text-[12px]">{s.description}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (s) => (
        <span className={[
          "inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest rounded-full px-2.5 py-1",
          s.isActive
            ? "bg-[#2e2e2e]/10 text-[#2e2e2e]"
            : "bg-[#e0e0e0] text-[#2e2e2e]/50",
        ].join(" ")}>
          {s.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "created",
      header: "Created",
      hideBelow: "lg",
      render: (s) => <span className="text-[#2e2e2e]/50 text-[12px]">{s.createdAt}</span>,
    },
    {
      key: "action",
      header: "Action",
      render: (s) => (
        <ActionPopover
          actions={
            s.isActive
              ? [{ label: "Deactivate", variant: "outline" as const, onClick: () => void handleDeactivate(s.id) }]
              : [{ label: "Activate",   variant: "primary" as const, onClick: () => void handleActivate(s.id) }]
          }
        />
      ),
    },
  ];

  return (
    <DashboardPage title="Services">
      {/* Header row with create button */}
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-[18px] font-bold text-[#2e2e2e]">All Services</h2>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest rounded-full px-4 py-2 bg-[#2e2e2e] text-[#f5f5f5] hover:bg-[#1a1a1a] transition-colors duration-200"
        >
          {showForm ? "Cancel" : "+ New Service"}
        </button>
      </div>

      {/* Create form slide-in */}
      {showForm && (
        <div className="bg-white border border-[#e0e0e0] rounded-[10px] px-6 py-5 flex flex-col gap-4">
          <p className="text-[12px] font-semibold text-[#2e2e2e] uppercase tracking-widest">New Service</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-[#2e2e2e]/60 uppercase tracking-widest">Name *</label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g. Caskets & Coffins"
                className="border border-[#e0e0e0] rounded-[8px] px-3 py-2 text-[12px] text-[#2e2e2e] placeholder:text-[#2e2e2e]/30 focus:outline-none focus:border-[#2e2e2e]/40"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-[#2e2e2e]/60 uppercase tracking-widest">Description</label>
              <input
                type="text"
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="Optional description"
                className="border border-[#e0e0e0] rounded-[8px] px-3 py-2 text-[12px] text-[#2e2e2e] placeholder:text-[#2e2e2e]/30 focus:outline-none focus:border-[#2e2e2e]/40"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void handleCreate()}
              disabled={submitting || !formName.trim()}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest rounded-full px-4 py-2 bg-[#2e2e2e] text-[#f5f5f5] hover:bg-[#1a1a1a] transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? "Creating…" : "Create Service"}
            </button>
          </div>
        </div>
      )}

      {/* Services table */}
      <section aria-label="All services">
        {loading ? (
          <TableSkeleton />
        ) : services.length === 0 ? (
          <div className="bg-white border border-[#e0e0e0] rounded-[10px] px-4 py-12 text-center text-[12px] text-[#2e2e2e]/40">
            No services yet. Create one above.
          </div>
        ) : (
          <Table columns={columns} rows={services} getRowKey={(s) => s.id} />
        )}
      </section>
    </DashboardPage>
  );
}
