"use client";

import { Icon } from "@iconify/react";

export type BadgeStatus =
  | "APPROVED" | "PENDING" | "REJECTED"
  | "IN_PROGRESS" | "DELIVERED" | "ACCEPTED" | "READY" | "DEACTIVATED"
  | "SUSPENDED" | "ACTIVE" | "DRAFT" | "COMPLETED" | "CANCELLED";

interface StatusBadgeProps {
  status: BadgeStatus | string;
}

const config: Record<BadgeStatus, { label: string; classes: string; icon: string }> = {
  APPROVED:    { label: "Approved",    classes: "bg-[#2e2e2e]/10 text-[#2e2e2e]",        icon: "mdi:check-circle-outline"   },
  PENDING:     { label: "Pending",     classes: "bg-[#2e2e2e]/6 text-[#2e2e2e]/50",      icon: "mdi:clock-outline"           },
  REJECTED:    { label: "Rejected",    classes: "bg-[#2e2e2e]/6 text-[#2e2e2e]/40",      icon: "mdi:close-circle-outline"    },
  IN_PROGRESS: { label: "In Progress", classes: "bg-[#2e2e2e]/12 text-[#2e2e2e]",        icon: "mdi:progress-clock"          },
  DELIVERED:   { label: "Delivered",   classes: "bg-[#2e2e2e]/15 text-[#2e2e2e]",        icon: "mdi:truck-check-outline"     },
  ACCEPTED:    { label: "Accepted",    classes: "bg-[#2e2e2e]/10 text-[#2e2e2e]",        icon: "mdi:check-outline"           },
  READY:       { label: "Ready",       classes: "bg-[#2e2e2e]/12 text-[#2e2e2e]",        icon: "mdi:package-variant-closed"  },
  DEACTIVATED: { label: "Deactivated", classes: "bg-[#2e2e2e]/6 text-[#2e2e2e]/40",      icon: "mdi:eye-off-outline"         },
  SUSPENDED:   { label: "Suspended",   classes: "bg-[#2e2e2e]/6 text-[#2e2e2e]/40",      icon: "mdi:pause-circle-outline"    },
  ACTIVE:      { label: "Active",      classes: "bg-[#2e2e2e]/10 text-[#2e2e2e]",        icon: "mdi:circle-outline"          },
  DRAFT:       { label: "Draft",       classes: "bg-[#2e2e2e]/6 text-[#2e2e2e]/50",      icon: "mdi:pencil-outline"          },
  COMPLETED:   { label: "Completed",   classes: "bg-[#2e2e2e]/15 text-[#2e2e2e]",        icon: "mdi:check-all"               },
  CANCELLED:   { label: "Cancelled",   classes: "bg-[#2e2e2e]/6 text-[#2e2e2e]/40",      icon: "mdi:cancel"                  },
};

const FALLBACK = { label: "Unknown", classes: "bg-[#2e2e2e]/6 text-[#2e2e2e]/40", icon: "mdi:help-circle-outline" };

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, classes, icon } = config[status as BadgeStatus] ?? FALLBACK;
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest rounded-full px-2.5 py-1 ${classes}`}>
      <Icon icon={icon} width={11} height={11} aria-hidden="true" />
      {label}
    </span>
  );
}
