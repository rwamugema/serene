import { Icon } from "@iconify/react";
import React from "react";

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-white border border-[#e0e0e0] rounded-[10px] px-4 py-12 flex flex-col items-center gap-3 text-center">
      <div className="w-10 h-10 rounded-full bg-[#2e2e2e]/8 flex items-center justify-center">
        <Icon icon={icon} width={22} height={22} className="text-[#2e2e2e]/60" aria-hidden="true" />
      </div>
      <p className="text-[13px] font-semibold text-[#2e2e2e]">{title}</p>
      <p className="text-[12px] text-[#2e2e2e]/40">{description}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
