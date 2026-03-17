"use client";

import { Icon } from "@iconify/react";

interface MetricCardProps {
  label: string;
  value: string;
  sub: string;
  icon: string;
  trend?: "up" | "down" | "neutral";
}

export function MetricCard({ label, value, sub, icon, trend }: MetricCardProps) {
  return (
    <div className="card-dark group flex items-start gap-4">
      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#f5f5f5] flex items-center justify-center group-hover:bg-[#2e2e2e]/8 transition-colors duration-200">
        <Icon icon={icon} width={20} height={20} className="text-[#2e2e2e]" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[#2e2e2e]/50 leading-tight">{label}</p>
        <p className="font-serif text-[28px] font-bold text-[#2e2e2e] leading-none mt-1">{value}</p>
        <p className="text-[11px] text-[#2e2e2e]/50 mt-1 flex items-center gap-1">
          {trend === "up"   && <Icon icon="mdi:arrow-up"   width={10} height={10} aria-hidden="true" />}
          {trend === "down" && <Icon icon="mdi:arrow-down" width={10} height={10} aria-hidden="true" />}
          {sub}
        </p>
      </div>
    </div>
  );
}
